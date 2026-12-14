package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record PropertyRequest(
        /** Optional on create: auto-generated when blank. */
        @Size(max = 20) String code,
        @NotBlank @Size(max = 150) String title,
        String description,
        @NotNull PropertyType type,
        @NotNull PropertyPurpose purpose,
        PropertyStatus status,
        java.util.UUID assignedBrokerId,

        // prices (required > 0 according to purpose is enforced in PropertyService)
        @DecimalMin(value = "0.00") BigDecimal salePrice,
        @DecimalMin(value = "0.00") BigDecimal rentPrice,
        @DecimalMin(value = "0.00") BigDecimal condoFee,
        @DecimalMin(value = "0.00") BigDecimal propertyTax,

        // features
        @Min(0) Integer bedrooms,
        @Min(0) Integer suites,
        @Min(0) Integer bathrooms,
        @Min(0) Integer parkingSpaces,
        @DecimalMin(value = "0.01") BigDecimal totalArea,
        @DecimalMin(value = "0.01") BigDecimal builtArea,
        Boolean furnished,
        Boolean acceptsPets,
        List<String> amenities,
        List<String> nearbyPlaces,

        // address
        @Pattern(regexp = "^$|^[0-9]{5}-?[0-9]{3}$", message = "CEP inválido") @Size(max = 9) String zipCode,
        @Size(max = 150) String street,
        @Size(max = 20) String number,
        @Size(max = 100) String complement,
        @Size(max = 100) String neighborhood,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Pattern(regexp = "^[A-Za-z]{2}$", message = "UF deve conter 2 letras") String state,
        BigDecimal latitude,
        BigDecimal longitude
) {
}
