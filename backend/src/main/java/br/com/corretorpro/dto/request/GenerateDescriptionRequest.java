package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyType;

import java.math.BigDecimal;

public record GenerateDescriptionRequest(
        String title,
        PropertyType type,
        PropertyPurpose purpose,
        BigDecimal salePrice,
        BigDecimal rentPrice,
        Integer bedrooms,
        Integer suites,
        Integer bathrooms,
        Integer parkingSpaces,
        BigDecimal totalArea,
        BigDecimal builtArea,
        boolean furnished,
        boolean acceptsPets,
        String neighborhood,
        String city,
        String state
) {
}
