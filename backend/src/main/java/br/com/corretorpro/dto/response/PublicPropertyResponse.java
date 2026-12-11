package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyPhoto;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.service.NearbyPoiService.NearbyCategoryGroup;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Public view of an AVAILABLE property (for shareable WhatsApp links).
 * Exposes only public broker contact details (name, phone, CRECI).
 */
public record PublicPropertyResponse(
        UUID id,
        String code,
        String title,
        String description,
        PropertyType type,
        PropertyPurpose purpose,
        BigDecimal salePrice,
        BigDecimal rentPrice,
        BigDecimal condoFee,
        BigDecimal propertyTax,
        Integer bedrooms,
        Integer suites,
        Integer bathrooms,
        Integer parkingSpaces,
        BigDecimal totalArea,
        BigDecimal builtArea,
        boolean furnished,
        boolean acceptsPets,
        List<String> amenities,
        List<String> nearbyPlaces,
        List<NearbyCategoryGroup> nearbyCategories,
        String street,
        String neighborhood,
        String city,
        String state,
        BigDecimal latitude,
        BigDecimal longitude,
        List<PropertyPhotoResponse> photos,
        PublicBrokerInfo broker
) {
    public record PublicBrokerInfo(
            UUID id,
            String slug,
            String name,
            String phone,
            String creci,
            String logoUrl,
            String primaryColor,
            String instagram,
            String facebook,
            String youtube,
            String linkedin,
            String tiktok,
            String website
    ) {
        public static PublicBrokerInfo from(Broker broker) {
            return new PublicBrokerInfo(
                    broker.getId(),
                    broker.getSlug(),
                    broker.getName(),
                    broker.getPhone(),
                    broker.getCreci(),
                    broker.getLogoUrl(),
                    broker.getPrimaryColor() != null ? broker.getPrimaryColor() : "#CFA041",
                    broker.getInstagram(),
                    broker.getFacebook(),
                    broker.getYoutube(),
                    broker.getLinkedin(),
                    broker.getTiktok(),
                    broker.getWebsite()
            );
        }
    }

    public static PublicPropertyResponse from(Property property, List<PropertyPhoto> photos, List<NearbyCategoryGroup> nearbyCategories) {
        return new PublicPropertyResponse(
                property.getId(),
                property.getCode(),
                property.getTitle(),
                property.getDescription(),
                property.getType(),
                property.getPurpose(),
                property.getSalePrice(),
                property.getRentPrice(),
                property.getCondoFee(),
                property.getPropertyTax(),
                property.getBedrooms(),
                property.getSuites(),
                property.getBathrooms(),
                property.getParkingSpaces(),
                property.getTotalArea(),
                property.getBuiltArea(),
                property.isFurnished(),
                property.isAcceptsPets(),
                PropertyResponse.splitPipe(property.getAmenities()),
                PropertyResponse.splitPipe(property.getNearbyPlaces()),
                nearbyCategories != null ? nearbyCategories : List.of(),
                property.getStreet(),
                property.getNeighborhood(),
                property.getCity(),
                property.getState(),
                property.getLatitude(),
                property.getLongitude(),
                photos.stream().map(PropertyPhotoResponse::from).toList(),
                PublicBrokerInfo.from(property.getBroker())
        );
    }
}
