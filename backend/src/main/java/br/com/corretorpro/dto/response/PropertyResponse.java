package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyPhoto;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public record PropertyResponse(
        UUID id,
        String code,
        String title,
        String description,
        PropertyType type,
        PropertyPurpose purpose,
        PropertyStatus status,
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
        String zipCode,
        String street,
        String number,
        String complement,
        String neighborhood,
        String city,
        String state,
        BigDecimal latitude,
        BigDecimal longitude,
        List<PropertyPhotoResponse> photos,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static PropertyResponse from(Property property, List<PropertyPhoto> photos) {
        return new PropertyResponse(
                property.getId(),
                property.getCode(),
                property.getTitle(),
                property.getDescription(),
                property.getType(),
                property.getPurpose(),
                property.getStatus(),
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
                splitPipe(property.getAmenities()),
                splitPipe(property.getNearbyPlaces()),
                property.getZipCode(),
                property.getStreet(),
                property.getNumber(),
                property.getComplement(),
                property.getNeighborhood(),
                property.getCity(),
                property.getState(),
                property.getLatitude(),
                property.getLongitude(),
                photos.stream().map(PropertyPhotoResponse::from).toList(),
                property.getCreatedAt(),
                property.getUpdatedAt()
        );
    }

    public static List<String> splitPipe(String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        return java.util.Arrays.stream(raw.split("\\|"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();
    }
}
