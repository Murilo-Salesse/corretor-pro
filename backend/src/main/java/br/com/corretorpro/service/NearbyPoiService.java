package br.com.corretorpro.service;

import br.com.corretorpro.entity.Property;
import br.com.corretorpro.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Fetches real nearby points of interest around a property's lat/lng using
 * OpenStreetMap Nominatim bounded viewbox search (100% free, no API key)
 * and caches the result permanently in PostgreSQL (property.nearby_places_json).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NearbyPoiService {

    private static final double BOX_DELTA_DEG = 0.025; // ~2.7 km radius
    private static final int MAX_RADIUS_METERS = 3000;
    private static final int MAX_ITEMS_PER_CATEGORY = 6;
    private static final String NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

    private final PropertyRepository propertyRepository;
    private final ObjectMapper objectMapper;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public record NearbyPoiItem(String name, int distanceMeters) {}

    public record NearbyCategoryGroup(String key, String label, List<NearbyPoiItem> items) {}

    private record CategoryQuery(String key, String label, String term) {}

    private static final List<CategoryQuery> CATEGORIES = List.of(
            new CategoryQuery("mobility", "Mobilidade", "terminal"),
            new CategoryQuery("gastronomy", "Gastronomia", "restaurante"),
            new CategoryQuery("education", "Educação", "escola"),
            new CategoryQuery("health", "Saúde e Bem-estar", "hospital"),
            new CategoryQuery("leisure", "Lazer", "praça"),
            new CategoryQuery("commerce", "Comércio e Serviços", "supermercado")
    );

    public List<NearbyCategoryGroup> getCachedNearby(Property property) {
        if (StringUtils.hasText(property.getNearbyPlacesJson())) {
            try {
                return objectMapper.readValue(
                        property.getNearbyPlacesJson(),
                        new TypeReference<List<NearbyCategoryGroup>>() {}
                );
            } catch (Exception ex) {
                log.warn("Failed to parse cached nearby_places_json for property {}: {}", property.getId(), ex.getMessage());
            }
        }
        return List.of();
    }

    public List<NearbyCategoryGroup> getOrFetchNearby(Property property) {
        List<NearbyCategoryGroup> cached = getCachedNearby(property);
        if (!cached.isEmpty()) {
            return cached;
        }

        if (property.getLatitude() == null || property.getLongitude() == null) {
            return List.of();
        }

        double lat = property.getLatitude().doubleValue();
        double lon = property.getLongitude().doubleValue();
        List<NearbyCategoryGroup> fetched = fetchFromNominatim(lat, lon);

        if (!fetched.isEmpty()) {
            try {
                property.setNearbyPlacesJson(objectMapper.writeValueAsString(fetched));
                propertyRepository.save(property);
            } catch (Exception ex) {
                log.warn("Failed to persist nearby_places_json for property {}: {}", property.getId(), ex.getMessage());
            }
        }

        return fetched;
    }

    private List<NearbyCategoryGroup> fetchFromNominatim(double lat, double lon) {
        double lonMin = lon - BOX_DELTA_DEG;
        double lonMax = lon + BOX_DELTA_DEG;
        double latMax = lat + BOX_DELTA_DEG;
        double latMin = lat - BOX_DELTA_DEG;
        String viewbox = String.format(Locale.US, "%.6f,%.6f,%.6f,%.6f", lonMin, latMax, lonMax, latMin);

        List<NearbyCategoryGroup> result = new ArrayList<>();
        for (CategoryQuery category : CATEGORIES) {
            NearbyCategoryGroup group = queryCategory(category, viewbox, lat, lon);
            if (!group.items().isEmpty()) {
                result.add(group);
            }
        }
        return result;
    }

    private NearbyCategoryGroup queryCategory(CategoryQuery category, String viewbox, double lat, double lon) {
        List<NearbyPoiItem> items = new ArrayList<>();
        Set<String> seen = new LinkedHashSet<>();

        try {
            String encoded = URLEncoder.encode(category.term(), StandardCharsets.UTF_8);
            String url = String.format(Locale.US,
                    "%s?format=json&q=%s&viewbox=%s&bounded=1&limit=8",
                    NOMINATIM_URL, encoded, viewbox);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(4))
                    .header("User-Agent", "KazaCorretorPro/1.0 (contato@kaza.com.br)")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) {
                JsonNode array = objectMapper.readTree(response.body());
                if (array.isArray()) {
                    for (JsonNode node : array) {
                        String name = node.path("name").asText("").trim();
                        if (name.isEmpty()) continue;

                        double elLat = node.path("lat").asDouble(Double.NaN);
                        double elLon = node.path("lon").asDouble(Double.NaN);
                        if (Double.isNaN(elLat) || Double.isNaN(elLon)) continue;

                        int distance = (int) Math.round(haversineMeters(lat, lon, elLat, elLon));
                        if (distance > MAX_RADIUS_METERS) continue;

                        String normalized = name.toLowerCase(Locale.ROOT);
                        if (seen.add(normalized)) {
                            items.add(new NearbyPoiItem(name, distance));
                        }
                    }
                }
            }
        } catch (Exception ex) {
            log.debug("Nominatim query failed for term '{}': {}", category.term(), ex.getMessage());
        }

        List<NearbyPoiItem> sorted = items.stream()
                .sorted(Comparator.comparingInt(NearbyPoiItem::distanceMeters))
                .limit(MAX_ITEMS_PER_CATEGORY)
                .toList();

        return new NearbyCategoryGroup(category.key(), category.label(), sorted);
    }

    private static double haversineMeters(double lat1, double lon1, double lat2, double lon2) {
        double r = 6371000.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
