package br.com.corretorpro.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.OffsetDateTime;
import java.util.UUID;

public record VisitRequest(
        @NotNull UUID propertyId,
        UUID leadId,
        UUID assignedBrokerId,
        @NotBlank @Size(max = 150) String visitorName,
        @Size(max = 30) String visitorPhone,
        @NotNull OffsetDateTime scheduledAt,
        String notes
) {
}
