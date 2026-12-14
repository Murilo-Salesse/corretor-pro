package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Deal;
import br.com.corretorpro.entity.enums.DealStatus;
import br.com.corretorpro.entity.enums.DealType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

public record DealResponse(
        UUID id,
        String title,
        DealType dealType,
        UUID propertyId,
        String propertyCode,
        UUID leadId,
        String clientName,
        BigDecimal dealValue,
        BigDecimal commissionRate,
        BigDecimal commissionValue,
        boolean partnerSplit,
        int participantsCount,
        BigDecimal mySharePercent,
        DealStatus status,
        LocalDate closedAt,
        LocalDate receivedAt,
        String notes,
        OffsetDateTime createdAt
) {
    public static DealResponse from(Deal deal) {
        return new DealResponse(
                deal.getId(),
                deal.getTitle(),
                deal.getDealType(),
                deal.getProperty() != null ? deal.getProperty().getId() : null,
                deal.getProperty() != null ? deal.getProperty().getCode() : null,
                deal.getLead() != null ? deal.getLead().getId() : null,
                deal.getClientName(),
                deal.getDealValue(),
                deal.getCommissionRate(),
                deal.getCommissionValue(),
                deal.isPartnerSplit(),
                deal.getParticipantsCount(),
                deal.getMySharePercent(),
                deal.getStatus(),
                deal.getClosedAt(),
                deal.getReceivedAt(),
                deal.getNotes(),
                deal.getCreatedAt()
        );
    }
}
