package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.GenerateDescriptionRequest;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Generates persuasive Portuguese real-estate listing descriptions from property attributes.
 */
@Service
public class AiDescriptionService {

    private static final Locale PT_BR = Locale.of("pt", "BR");

    public String generate(GenerateDescriptionRequest req) {
        String typeLabel = typeLabel(req.type());
        String purposeLabel = purposeLabel(req.purpose());
        String location = buildLocation(req);

        StringBuilder sb = new StringBuilder();
        sb.append("Excelente oportunidade! ").append(typeLabel).append(" ").append(purposeLabel);
        if (StringUtils.hasText(location)) {
            sb.append(" em ").append(location);
        }
        sb.append(".\n\n");

        List<String> specs = new ArrayList<>();
        if (req.bedrooms() != null && req.bedrooms() > 0) {
            String bed = req.bedrooms() + " dormitório" + (req.bedrooms() > 1 ? "s" : "");
            if (req.suites() != null && req.suites() > 0) {
                bed += " (sendo " + req.suites() + " suíte" + (req.suites() > 1 ? "s" : "") + ")";
            }
            specs.add(bed);
        }
        if (req.bathrooms() != null && req.bathrooms() > 0) {
            specs.add(req.bathrooms() + " banheiro" + (req.bathrooms() > 1 ? "s" : ""));
        }
        if (req.parkingSpaces() != null && req.parkingSpaces() > 0) {
            specs.add(req.parkingSpaces() + " vaga" + (req.parkingSpaces() > 1 ? "s" : "") + " de garagem");
        }
        if (req.builtArea() != null) {
            specs.add(req.builtArea().stripTrailingZeros().toPlainString() + " m² de área construída");
        }
        if (req.totalArea() != null) {
            specs.add(req.totalArea().stripTrailingZeros().toPlainString() + " m² de área total");
        }

        if (!specs.isEmpty()) {
            sb.append("O imóvel conta com ").append(String.join(", ", specs)).append(", oferecendo conforto, praticidade e ótimo aproveitamento dos espaços.\n\n");
        }

        List<String> extras = new ArrayList<>();
        if (req.furnished()) extras.add("imóvel mobiliado, pronto para morar");
        if (req.acceptsPets()) extras.add("aceita pets");
        if (!extras.isEmpty()) {
            sb.append("Diferenciais: ").append(String.join(" e ", extras)).append(".\n\n");
        }

        NumberFormat brl = NumberFormat.getCurrencyInstance(PT_BR);
        if (req.salePrice() != null) {
            sb.append("Valor de venda: ").append(brl.format(req.salePrice())).append(".\n");
        }
        if (req.rentPrice() != null) {
            sb.append("Valor de locação: ").append(brl.format(req.rentPrice())).append("/mês.\n");
        }

        sb.append("\nEntre em contato para mais informações e agende sua visita!");
        return sb.toString().trim();
    }

    private String buildLocation(GenerateDescriptionRequest req) {
        List<String> parts = new ArrayList<>();
        if (StringUtils.hasText(req.neighborhood())) parts.add(req.neighborhood().trim());
        if (StringUtils.hasText(req.city())) {
            parts.add(StringUtils.hasText(req.state())
                    ? req.city().trim() + "/" + req.state().trim().toUpperCase(Locale.ROOT)
                    : req.city().trim());
        }
        return String.join(", ", parts);
    }

    private String typeLabel(PropertyType type) {
        if (type == null) return "Imóvel";
        return switch (type) {
            case HOUSE -> "Casa";
            case APARTMENT -> "Apartamento";
            case CONDO_HOUSE -> "Casa em condomínio";
            case LAND -> "Terreno";
            case COMMERCIAL -> "Imóvel comercial";
            case FARM -> "Chácara / Fazenda";
            case OTHER -> "Imóvel";
        };
    }

    private String purposeLabel(PropertyPurpose purpose) {
        if (purpose == null) return "disponível";
        return switch (purpose) {
            case SALE -> "à venda";
            case RENT -> "para locação";
            case SALE_AND_RENT -> "para venda ou locação";
        };
    }
}
