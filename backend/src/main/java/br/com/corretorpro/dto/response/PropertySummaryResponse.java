package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.service.PropertyQualityCalculator;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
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
        String coverPhotoUrl,
        int photosCount,
        int qualityScore,
        List<PropertyQualityCalculator.QualityItem> qualityBreakdown,
        long viewsCount,
        UUID assignedBrokerId,
        String assignedBrokerName,
        OffsetDateTime createdAt
) {
    public static PropertySummaryResponse from(Property p, String coverPhotoUrl, int photosCount) {
        PropertyQualityCalculator.QualityResult quality = PropertyQualityCalculator.evaluate(p, photosCount);
        return new PropertySummaryResponse(
                p.getId(),
                p.getCode(),
                p.getTitle(),
                p.getType(),
                p.getPurpose(),
                p.getStatus(),
                p.getSalePrice(),
                p.getRentPrice(),
                p.getBedrooms(),
                p.getBathrooms(),
                p.getParkingSpaces(),
                p.getTotalArea(),
                p.getNeighborhood(),
                p.getCity(),
                p.getState(),
                coverPhotoUrl,
                photosCount,
                quality.totalScore(),
                quality.breakdown(),
                p.getViewsCount(),
                p.getBroker() != null ? p.getBroker().getId() : null,
                p.getBroker() != null ? p.getBroker().getName() : null,
                p.getCreatedAt()
        );
    }
}
