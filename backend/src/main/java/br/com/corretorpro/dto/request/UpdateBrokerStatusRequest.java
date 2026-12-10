package br.com.corretorpro.dto.request;

import jakarta.validation.constraints.NotNull;

public record UpdateBrokerStatusRequest(
        @NotNull Boolean active
) {
}
