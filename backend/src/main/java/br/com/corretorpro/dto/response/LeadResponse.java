package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.enums.LeadSource;
import br.com.corretorpro.entity.enums.LeadStage;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyType;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record LeadResponse(
        UUID id,
        UUID propertyId,
        String propertyCode,
        String propertyTitle,
        String name,
        String phone,
        String email,
        LeadStage stage,
        LeadSource source,
        String notes,
        PropertyPurpose desiredPurpose,
        PropertyType desiredType,
        BigDecimal maxBudget,
        String desiredCity,
        Integer minBedrooms,
        String brokerName,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static LeadResponse from(Lead lead) {
        Property prop = lead.getProperty();
        return new LeadResponse(
                lead.getId(),
                prop != null ? prop.getId() : null,
                prop != null ? prop.getCode() : null,
                prop != null ? prop.getTitle() : null,
                lead.getName(),
                lead.getPhone(),
                lead.getEmail(),
                lead.getStage(),
                lead.getSource(),
                lead.getNotes(),
                lead.getDesiredPurpose(),
                lead.getDesiredType(),
                lead.getMaxBudget(),
                lead.getDesiredCity(),
                lead.getMinBedrooms(),
                lead.getBroker() != null ? lead.getBroker().getName() : null,
                lead.getCreatedAt(),
                lead.getUpdatedAt()
        );
    }
}
