package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record PropertySummaryResponse(
        UUID id,
        String code,
        String title,
        PropertyType type,
        PropertyPurpose purpose,
        PropertyStatus status,
        BigDecimal salePrice,
        BigDecimal rentPrice,
        Integer bedrooms,
        Integer bathrooms,
        Integer parkingSpaces,
        BigDecimal totalArea,
        String neighborhood,
        String city,
        String state,
        BigDecimal latitude,
        BigDecimal longitude,
        String coverPhotoUrl,
        long viewsCount,
        String brokerName,
        OffsetDateTime createdAt
) {
    public static PropertySummaryResponse from(Property property, String coverPhotoUrl) {
        return new PropertySummaryResponse(
                property.getId(),
                property.getCode(),
                property.getTitle(),
                property.getType(),
                property.getPurpose(),
                property.getStatus(),
                property.getSalePrice(),
                property.getRentPrice(),
                property.getBedrooms(),
                property.getBathrooms(),
                property.getParkingSpaces(),
                property.getTotalArea(),
                property.getNeighborhood(),
                property.getCity(),
                property.getState(),
                property.getLatitude(),
                property.getLongitude(),
                coverPhotoUrl,
                property.getViewsCount(),
                property.getBroker() != null ? property.getBroker().getName() : null,
                property.getCreatedAt()
        );
    }
}
