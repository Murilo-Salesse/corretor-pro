package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.LeadInteraction;
import br.com.corretorpro.entity.enums.LeadInteractionType;

import java.time.OffsetDateTime;
import java.util.UUID;

public record LeadInteractionResponse(
        UUID id,
        LeadInteractionType type,
        String content,
        String authorName,
        OffsetDateTime createdAt
) {
    public static LeadInteractionResponse from(LeadInteraction entity) {
        return new LeadInteractionResponse(
                entity.getId(),
                entity.getType(),
                entity.getContent(),
                entity.getBroker() != null ? entity.getBroker().getName() : null,
                entity.getCreatedAt()
        );
    }
}
