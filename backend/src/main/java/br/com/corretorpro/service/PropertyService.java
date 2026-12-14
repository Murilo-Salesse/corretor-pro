package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.PropertyPhotoRequest;
import br.com.corretorpro.dto.request.PropertyRequest;
import br.com.corretorpro.dto.response.PageResponse;
import br.com.corretorpro.dto.response.PropertyPhotoResponse;
import br.com.corretorpro.dto.response.PropertyResponse;
import br.com.corretorpro.dto.response.PropertySummaryResponse;
import br.com.corretorpro.dto.response.PublicPortalResponse;
import br.com.corretorpro.dto.response.PublicPropertyResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyPhoto;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.exception.ConflictException;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.PropertyPhotoRepository;
import br.com.corretorpro.repository.PropertyRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final PropertyPhotoRepository photoRepository;
    private final BrokerRepository brokerRepository;
    private final NearbyPoiService nearbyPoiService;
    private final TeamService teamService;

    private static final long ESSENTIAL_PROPERTY_LIMIT = 300;

    @Transactional
    public PropertyResponse create(UUID brokerId, PropertyRequest request) {
        validatePrices(request);

        Broker broker = teamService.resolveTargetBroker(brokerId, request.assignedBrokerId());
        if (broker.getPlan() == BrokerPlan.ESSENTIAL
                && propertyRepository.countByBrokerId(broker.getId()) >= ESSENTIAL_PROPERTY_LIMIT) {
            throw new BadRequestException(
                    "Limite de 300 imóveis do plano Essencial atingido. Faça upgrade para o plano Profissional.");
        }

        String code = resolveCode(broker.getId(), request.code(), request.type());
        if (propertyRepository.existsByBrokerIdAndCode(broker.getId(), code)) {
            throw new ConflictException("Já existe um imóvel com o código " + code);
        }

        Property property = new Property();
        property.setBroker(broker);
        property.setCode(code);
        applyFields(property, request);
        if (request.status() == null) {
            property.setStatus(PropertyStatus.AVAILABLE);
        }

        Property saved = propertyRepository.saveAndFlush(property);
        return PropertyResponse.from(saved, List.of());
    }

    @Transactional(readOnly = true)
    public PageResponse<PropertySummaryResponse> list(UUID brokerId,
                                                      PropertyStatus status,
                                                      PropertyType type,
                                                      PropertyPurpose purpose,
                                                      String city,
                                                      String neighborhood,
                                                      String search,
                                                      Pageable pageable) {
        List<UUID> visibleIds = teamService.visibleBrokerIds(brokerId);
        Specification<Property> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(root.get("broker").get("id").in(visibleIds));

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (type != null) {
                predicates.add(cb.equal(root.get("type"), type));
            }
            if (purpose != null) {
                if (purpose == PropertyPurpose.SALE) {
                    predicates.add(root.get("purpose").in(PropertyPurpose.SALE, PropertyPurpose.SALE_AND_RENT));
                } else if (purpose == PropertyPurpose.RENT) {
                    predicates.add(root.get("purpose").in(PropertyPurpose.RENT, PropertyPurpose.SALE_AND_RENT));
                } else {
                    predicates.add(cb.equal(root.get("purpose"), purpose));
                }
            }
            if (StringUtils.hasText(city)) {
                predicates.add(cb.like(cb.lower(root.get("city")), "%" + city.trim().toLowerCase(Locale.ROOT) + "%"));
            }
            if (StringUtils.hasText(neighborhood)) {
                predicates.add(cb.like(cb.lower(root.get("neighborhood")),
                        "%" + neighborhood.trim().toLowerCase(Locale.ROOT) + "%"));
            }
            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("code")), pattern),
                        cb.like(cb.lower(root.get("neighborhood")), pattern),
                        cb.like(cb.lower(root.get("city")), pattern)
                ));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };

        Page<PropertySummaryResponse> page = propertyRepository.findAll(spec, pageable)
                .map(property -> {
                    String coverUrl = photoRepository
                            .findFirstByPropertyIdOrderByCoverDescPositionAscCreatedAtAsc(property.getId())
                            .map(PropertyPhoto::getUrl)
                            .orElse(null);
                    int photosCount = (int) photoRepository.countByPropertyId(property.getId());
                    return PropertySummaryResponse.from(property, coverUrl, photosCount);
                });

        return PageResponse.from(page);
    }

    @Transactional(readOnly = true)
    public PropertyResponse getById(UUID brokerId, UUID propertyId) {
        Property property = findOwnedOrThrow(brokerId, propertyId);
        List<PropertyPhoto> photos = photoRepository.findAllByPropertyIdOrderByPositionAscCreatedAtAsc(propertyId);
        return PropertyResponse.from(property, photos);
    }

    @Transactional
    public PublicPropertyResponse getPublicById(UUID propertyId) {
        Property property = propertyRepository.findByIdAndStatus(propertyId, PropertyStatus.AVAILABLE)
                .filter(p -> p.getBroker().isActive())
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));
        property.setViewsCount(property.getViewsCount() + 1);
        propertyRepository.save(property);
        List<PropertyPhoto> photos = photoRepository.findAllByPropertyIdOrderByPositionAscCreatedAtAsc(propertyId);
        var cachedNearby = nearbyPoiService.getCachedNearby(property);
        return PublicPropertyResponse.from(property, photos, cachedNearby);
    }

    @Transactional
    public List<NearbyPoiService.NearbyCategoryGroup> getPublicNearby(UUID propertyId) {
        Property property = propertyRepository.findByIdAndStatus(propertyId, PropertyStatus.AVAILABLE)
                .filter(p -> p.getBroker().isActive())
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));
        return nearbyPoiService.getOrFetchNearby(property);
    }

    @Transactional(readOnly = true)
    public PublicPortalResponse getPublicPortal(String brokerKey,
                                                PropertyType type,
                                                PropertyPurpose purpose,
                                                String search,
                                                Pageable pageable) {
        Broker broker = resolveActiveBroker(brokerKey);

        PageResponse<PropertySummaryResponse> properties = list(
                broker.getId(), PropertyStatus.AVAILABLE, type, purpose, null, null, search, pageable);

        return new PublicPortalResponse(PublicPortalResponse.PublicBrokerProfile.from(broker), properties);
    }

    private Broker resolveActiveBroker(String brokerKey) {
        Broker found;
        try {
            UUID id = UUID.fromString(brokerKey);
            found = brokerRepository.findById(id)
                    .filter(Broker::isActive)
                    .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        } catch (IllegalArgumentException ignored) {
            found = brokerRepository.findBySlug(brokerKey)
                    .filter(Broker::isActive)
                    .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        }
        // If this broker belongs to an agency, always serve the agency's unified public portal
        if (found.getAgencyId() != null) {
            return brokerRepository.findById(found.getAgencyId())
                    .filter(Broker::isActive)
                    .orElse(found);
        }
        return found;
    }

    @Transactional
    public PropertyResponse update(UUID brokerId, UUID propertyId, PropertyRequest request) {
        validatePrices(request);
        Property property = findOwnedOrThrow(brokerId, propertyId);

        if (StringUtils.hasText(request.code())) {
            String code = request.code().trim().toUpperCase(Locale.ROOT);
            if (propertyRepository.existsByBrokerIdAndCodeAndIdNot(brokerId, code, propertyId)) {
                throw new ConflictException("Já existe um imóvel com o código " + code);
            }
            property.setCode(code);
        }

        applyFields(property, request);
        if (request.assignedBrokerId() != null) {
            property.setBroker(teamService.resolveTargetBroker(brokerId, request.assignedBrokerId()));
        }
        Property saved = propertyRepository.saveAndFlush(property);
        List<PropertyPhoto> photos = photoRepository.findAllByPropertyIdOrderByPositionAscCreatedAtAsc(propertyId);
        return PropertyResponse.from(saved, photos);
    }

    @Transactional
    public PropertyResponse updateStatus(UUID brokerId, UUID propertyId, PropertyStatus status) {
        Property property = findOwnedOrThrow(brokerId, propertyId);
        property.setStatus(status);
        Property saved = propertyRepository.saveAndFlush(property);
        List<PropertyPhoto> photos = photoRepository.findAllByPropertyIdOrderByPositionAscCreatedAtAsc(propertyId);
        return PropertyResponse.from(saved, photos);
    }

    @Transactional
    public void delete(UUID brokerId, UUID propertyId) {
        Property property = findOwnedOrThrow(brokerId, propertyId);
        propertyRepository.delete(property);
    }

    // ---- Photos ----

    @Transactional
    public PropertyPhotoResponse addPhoto(UUID brokerId, UUID propertyId, PropertyPhotoRequest request) {
        Property property = findOwnedOrThrow(brokerId, propertyId);
        long existingCount = photoRepository.countByPropertyId(propertyId);
        boolean shouldBeCover = Boolean.TRUE.equals(request.cover()) || existingCount == 0;

        if (shouldBeCover) {
            photoRepository.clearCoverByPropertyId(propertyId);
        }

        PropertyPhoto photo = new PropertyPhoto();
        photo.setProperty(property);
        photo.setUrl(request.url().trim());
        photo.setCaption(request.caption());
        photo.setPosition(request.position() != null ? request.position() : (int) existingCount);
        photo.setCover(shouldBeCover);

        return PropertyPhotoResponse.from(photoRepository.saveAndFlush(photo));
    }

    @Transactional
    public void setCoverPhoto(UUID brokerId, UUID propertyId, UUID photoId) {
        findOwnedOrThrow(brokerId, propertyId);
        PropertyPhoto photo = photoRepository.findByIdAndPropertyId(photoId, propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Foto não encontrada"));

        photoRepository.clearCoverByPropertyId(propertyId);
        photo.setCover(true);
        photoRepository.saveAndFlush(photo);
    }

    @Transactional
    public void removePhoto(UUID brokerId, UUID propertyId, UUID photoId) {
        findOwnedOrThrow(brokerId, propertyId);
        PropertyPhoto photo = photoRepository.findByIdAndPropertyId(photoId, propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Foto não encontrada"));

        boolean wasCover = photo.isCover();
        photoRepository.delete(photo);
        photoRepository.flush();

        if (wasCover) {
            photoRepository.findFirstByPropertyIdOrderByCoverDescPositionAscCreatedAtAsc(propertyId)
                    .ifPresent(next -> {
                        next.setCover(true);
                        photoRepository.save(next);
                    });
        }
    }

    private Property findOwnedOrThrow(UUID brokerId, UUID propertyId) {
        return propertyRepository.findByIdAndBrokerIdIn(propertyId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));
    }

    private void validatePrices(PropertyRequest request) {
        if (request.purpose().isForSale()
                && (request.salePrice() == null || request.salePrice().compareTo(BigDecimal.ZERO) <= 0)) {
            throw new BadRequestException("Valor de venda é obrigatório para imóveis à venda");
        }
        if (request.purpose().isForRent()
                && (request.rentPrice() == null || request.rentPrice().compareTo(BigDecimal.ZERO) <= 0)) {
            throw new BadRequestException("Valor de aluguel é obrigatório para imóveis para locação");
        }
    }

    private void applyFields(Property property, PropertyRequest request) {
        property.setTitle(request.title().trim());
        property.setDescription(request.description());
        property.setType(request.type());
        property.setPurpose(request.purpose());
        if (request.status() != null) {
            property.setStatus(request.status());
        }
        property.setSalePrice(request.purpose().isForSale() ? request.salePrice() : null);
        property.setRentPrice(request.purpose().isForRent() ? request.rentPrice() : null);
        property.setCondoFee(request.condoFee());
        property.setPropertyTax(request.propertyTax());
        property.setBedrooms(request.bedrooms());
        property.setSuites(request.suites());
        property.setBathrooms(request.bathrooms());
        property.setParkingSpaces(request.parkingSpaces());
        property.setTotalArea(request.totalArea());
        property.setBuiltArea(request.builtArea());
        property.setFurnished(Boolean.TRUE.equals(request.furnished()));
        property.setAcceptsPets(Boolean.TRUE.equals(request.acceptsPets()));
        property.setAmenities(joinPipe(request.amenities()));
        property.setNearbyPlaces(joinPipe(request.nearbyPlaces()));
        property.setZipCode(request.zipCode());
        property.setStreet(request.street());
        property.setNumber(request.number());
        property.setComplement(request.complement());
        property.setNeighborhood(request.neighborhood());
        property.setCity(request.city().trim());
        property.setState(request.state().trim().toUpperCase(Locale.ROOT));
        boolean coordsChanged = !java.util.Objects.equals(property.getLatitude(), request.latitude())
                || !java.util.Objects.equals(property.getLongitude(), request.longitude());
        property.setLatitude(request.latitude());
        property.setLongitude(request.longitude());
        if (coordsChanged) {
            property.setNearbyPlacesJson(null);
        }
    }

    private String joinPipe(List<String> items) {
        if (items == null || items.isEmpty()) return null;
        String joined = items.stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .distinct()
                .collect(java.util.stream.Collectors.joining("|"));
        return joined.isEmpty() ? null : joined;
    }

    private String resolveCode(UUID brokerId, String requestedCode, PropertyType type) {
        if (StringUtils.hasText(requestedCode)) {
            return requestedCode.trim().toUpperCase(Locale.ROOT);
        }
        String prefix = switch (type) {
            case HOUSE -> "CA";
            case APARTMENT -> "AP";
            case CONDO_HOUSE -> "CC";
            case LAND -> "TE";
            case COMMERCIAL -> "CO";
            case FARM -> "FA";
            case OTHER -> "IM";
        };
        String generated;
        do {
            generated = prefix + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase(Locale.ROOT);
        } while (propertyRepository.existsByBrokerIdAndCode(brokerId, generated));
        return generated;
    }
}
