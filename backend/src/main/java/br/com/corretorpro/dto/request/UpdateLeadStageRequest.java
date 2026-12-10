package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.LeadStage;
import jakarta.validation.constraints.NotNull;

public record UpdateLeadStageRequest(
        @NotNull LeadStage stage
) {
}
