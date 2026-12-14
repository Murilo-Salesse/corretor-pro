package br.com.corretorpro.service;

import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.enums.PropertyType;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;

/**
 * Deterministic, zero-AI-cost commercial quality score (0–100) for a property listing.
 */
public final class PropertyQualityCalculator {

    private PropertyQualityCalculator() {}

    public record QualityItem(
            String key,
            String label,
            int score,
            int maxScore,
            String tip
    ) {}

    public record QualityResult(
            int totalScore,
            List<QualityItem> breakdown
    ) {}

    public static QualityResult evaluate(Property p, int photosCount) {
        // 1. Fotos e apresentação (25 pts)
        int photosScore;
        String photosTip = null;
        if (photosCount >= 5) {
            photosScore = 25;
        } else if (photosCount >= 3) {
            photosScore = 20;
            photosTip = "Adicione pelo menos 5 fotos para atingir a pontuação máxima.";
        } else if (photosCount >= 1) {
            photosScore = 12;
            photosTip = "Adicione mais fotos para valorizar o anúncio (ideal: 5 ou mais).";
        } else {
            photosScore = 0;
            photosTip = "Adicione fotos do imóvel para atrair mais interessados.";
        }
        QualityItem photosItem = new QualityItem("photos", "Fotos e apresentação", photosScore, 25, photosTip);

        // 2. Título e descrição (20 pts)
        int titleLen = p.getTitle() != null ? p.getTitle().trim().length() : 0;
        int descLen = p.getDescription() != null ? p.getDescription().trim().length() : 0;
        int titlePts = titleLen >= 15 ? 8 : (titleLen >= 5 ? 4 : 0);
        int descPts = descLen >= 120 ? 12 : (descLen >= 30 ? 6 : 0);
        int textScore = titlePts + descPts;
        String textTip = textScore < 20
                ? "Complete o título e descreva os diferenciais reais do imóvel."
                : null;
        QualityItem textItem = new QualityItem("text", "Título e descrição", textScore, 20, textTip);

        // 3. Características (15 pts)
        int featScore;
        if (p.getType() == PropertyType.LAND) {
            featScore = hasPositive(p.getTotalArea()) ? 15 : 0;
        } else {
            int pts = 0;
            if (p.getBedrooms() != null) pts += 4;
            if (p.getBathrooms() != null) pts += 4;
            if (p.getParkingSpaces() != null) pts += 3;
            if (hasPositive(p.getTotalArea()) || hasPositive(p.getBuiltArea())) pts += 4;
            featScore = pts;
        }
        String featTip = featScore < 15
                ? (p.getType() == PropertyType.LAND
                    ? "Informe a área total do terreno."
                    : "Preencha quartos, banheiros, vagas de garagem e área do imóvel.")
                : null;
        QualityItem featItem = new QualityItem("features", "Características", featScore, 15, featTip);

        // 4. Localização (15 pts)
        int locScore = 0;
        if (StringUtils.hasText(p.getCity()) && StringUtils.hasText(p.getState())) locScore += 5;
        if (StringUtils.hasText(p.getNeighborhood())) locScore += 5;
        if (StringUtils.hasText(p.getStreet()) || StringUtils.hasText(p.getZipCode())
                || (p.getLatitude() != null && p.getLongitude() != null)) {
            locScore += 5;
        }
        String locTip = locScore < 15
                ? "Informe bairro, endereço/CEP ou localização no mapa."
                : null;
        QualityItem locItem = new QualityItem("location", "Localização", locScore, 15, locTip);

        // 5. Valores e negociação (15 pts)
        int priceScore = 0;
        if (hasPositive(p.getSalePrice()) || hasPositive(p.getRentPrice())) priceScore += 12;
        if (p.getCondoFee() != null || p.getPropertyTax() != null
                || p.getType() == PropertyType.LAND || p.getType() == PropertyType.FARM) {
            priceScore += 3;
        }
        String priceTip = priceScore < 15
                ? "Informe o valor de venda/aluguel e custos (condomínio ou IPTU)."
                : null;
        QualityItem priceItem = new QualityItem("pricing", "Valores e negociação", priceScore, 15, priceTip);

        // 6. Diferenciais (10 pts)
        int diffCount = 0;
        if (StringUtils.hasText(p.getAmenities())) diffCount += 2;
        if (StringUtils.hasText(p.getNearbyPlaces())) diffCount += 1;
        if (p.isFurnished()) diffCount += 1;
        if (p.isAcceptsPets()) diffCount += 1;
        if (p.getSuites() != null && p.getSuites() > 0) diffCount += 1;
        int diffScore = diffCount >= 2 ? 10 : (diffCount == 1 ? 5 : 0);
        String diffTip = diffScore < 10
                ? "Adicione comodidades/diferenciais (ex: piscina, área gourmet, mobiliado)."
                : null;
        QualityItem diffItem = new QualityItem("differentials", "Diferenciais", diffScore, 10, diffTip);

        int total = photosScore + textScore + featScore + locScore + priceScore + diffScore;
        return new QualityResult(total, List.of(photosItem, textItem, featItem, locItem, priceItem, diffItem));
    }

    private static boolean hasPositive(BigDecimal value) {
        return value != null && value.compareTo(BigDecimal.ZERO) > 0;
    }
}
