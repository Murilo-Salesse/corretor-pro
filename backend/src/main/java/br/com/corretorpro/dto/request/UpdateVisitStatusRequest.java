package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.VisitStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateVisitStatusRequest(
        @NotNull VisitStatus status
) {
}
