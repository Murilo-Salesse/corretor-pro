package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.DealStatus;
import br.com.corretorpro.entity.enums.DealType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record DealRequest(
        @NotBlank @Size(max = 200) String title,
        @NotNull DealType dealType,
        UUID propertyId,
        UUID leadId,
        @Size(max = 150) String clientName,
        @NotNull @DecimalMin("0.01") BigDecimal dealValue,
        @NotNull @DecimalMin("0.01") BigDecimal commissionRate,
        boolean partnerSplit,
        Integer participantsCount,
        BigDecimal mySharePercent,
        DealStatus status,
        @NotNull LocalDate closedAt,
        @Size(max = 1000) String notes
) {
}
