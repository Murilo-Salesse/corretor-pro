package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.LeadSource;
import br.com.corretorpro.entity.enums.LeadStage;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record LeadRequest(
        UUID propertyId,
        UUID assignedBrokerId,
        @NotBlank @Size(max = 150) String name,
        @Size(max = 30) String phone,
        @Email @Size(max = 150) String email,
        LeadStage stage,
        LeadSource source,
        String notes,
        PropertyPurpose desiredPurpose,
        PropertyType desiredType,
        @DecimalMin("0.00") BigDecimal maxBudget,
        @Size(max = 100) String desiredCity,
        @Min(0) Integer minBedrooms
) {
}
