package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.Visit;
import br.com.corretorpro.entity.enums.VisitStatus;

import java.time.OffsetDateTime;
import java.util.UUID;

public record VisitResponse(
        UUID id,
        UUID propertyId,
        String propertyCode,
        String propertyTitle,
        UUID leadId,
        String visitorName,
        String visitorPhone,
        OffsetDateTime scheduledAt,
        VisitStatus status,
        String notes,
        String brokerName,
        OffsetDateTime createdAt
) {
    public static VisitResponse from(Visit visit) {
        Property prop = visit.getProperty();
        Lead lead = visit.getLead();
        return new VisitResponse(
                visit.getId(),
                prop.getId(),
                prop.getCode(),
                prop.getTitle(),
                lead != null ? lead.getId() : null,
                visit.getVisitorName(),
                visit.getVisitorPhone(),
                visit.getScheduledAt(),
                visit.getStatus(),
                visit.getNotes(),
                visit.getBroker() != null ? visit.getBroker().getName() : null,
                visit.getCreatedAt()
        );
    }
}
