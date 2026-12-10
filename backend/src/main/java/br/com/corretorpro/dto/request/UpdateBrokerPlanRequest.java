package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.BrokerPlan;
import jakarta.validation.constraints.NotNull;

public record UpdateBrokerPlanRequest(
        @NotNull BrokerPlan plan
) {
}
