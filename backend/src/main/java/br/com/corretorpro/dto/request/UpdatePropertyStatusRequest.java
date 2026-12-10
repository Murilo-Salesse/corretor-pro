package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.PropertyStatus;
import jakarta.validation.constraints.NotNull;

public record UpdatePropertyStatusRequest(
        @NotNull PropertyStatus status
) {
}
