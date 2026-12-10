package br.com.corretorpro.controller;

import br.com.corretorpro.dto.response.PropertyPhotoResponse;
import br.com.corretorpro.dto.response.PublicPropertyResponse;
import br.com.corretorpro.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.HtmlUtils;

import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

/**
 * Renders Open Graph metadata (cover photo, title, price) for WhatsApp/Facebook/Telegram crawlers,
 * then redirects human visitors straight to the Angular property page.
 */
@RestController
@RequestMapping("/share")
@RequiredArgsConstructor
public class PublicShareController {

    private static final Locale PT_BR = Locale.of("pt", "BR");

    private final PropertyService propertyService;

    @Value("${app.frontend-url:http://localhost:4200}")
    private String frontendUrl;

    @GetMapping(value = "/p/{id}", produces = MediaType.TEXT_HTML_VALUE)
    public String shareProperty(@PathVariable UUID id) {
        PublicPropertyResponse prop = propertyService.getPublicById(id);
        String targetUrl = frontendUrl.replaceAll("/+$", "") + "/p/" + id;

        String priceText = formatPrice(prop);
        String title = priceText.isEmpty() ? prop.title() : prop.title() + " — " + priceText;
        String description = buildDescription(prop);
        String coverImage = prop.photos().stream()
                .filter(PropertyPhotoResponse::cover)
                .findFirst()
                .or(() -> prop.photos().stream().findFirst())
                .map(PropertyPhotoResponse::url)
                .orElse("");

        String safeTitle = HtmlUtils.htmlEscape(title);
        String safeDesc = HtmlUtils.htmlEscape(description);
        String safeImg = HtmlUtils.htmlEscape(coverImage);
        String safeUrl = HtmlUtils.htmlEscape(targetUrl);

        return """
                <!doctype html>
                <html lang="pt-BR">
                <head>
                  <meta charset="utf-8">
                  <title>%s</title>
                  <meta property="og:type" content="website">
                  <meta property="og:title" content="%s">
                  <meta property="og:description" content="%s">
                  <meta property="og:url" content="%s">
                  %s
                  <meta name="twitter:card" content="summary_large_image">
                  <meta http-equiv="refresh" content="0;url=%s">
                </head>
                <body>
                  <p>Abrindo imóvel... <a href="%s">Clique aqui se não redirecionar</a>.</p>
                  <script>window.location.replace("%s");</script>
                </body>
                </html>
                """.formatted(
                safeTitle,
                safeTitle,
                safeDesc,
                safeUrl,
                safeImg.isEmpty() ? "" : "<meta property=\"og:image\" content=\"" + safeImg + "\">",
                safeUrl,
                safeUrl,
                safeUrl
        );
    }

    private String formatPrice(PublicPropertyResponse prop) {
        NumberFormat brl = NumberFormat.getCurrencyInstance(PT_BR);
        brl.setMaximumFractionDigits(0);
        if (prop.salePrice() != null) {
            return brl.format(prop.salePrice());
        }
        if (prop.rentPrice() != null) {
            return brl.format(prop.rentPrice()) + "/mês";
        }
        return "";
    }

    private String buildDescription(PublicPropertyResponse prop) {
        List<String> parts = new ArrayList<>();
        if (prop.neighborhood() != null && !prop.neighborhood().isBlank()) {
            parts.add(prop.neighborhood() + ", " + prop.city() + "/" + prop.state());
        } else {
            parts.add(prop.city() + "/" + prop.state());
        }
        if (prop.bedrooms() != null && prop.bedrooms() > 0) parts.add(prop.bedrooms() + " dorm.");
        if (prop.parkingSpaces() != null && prop.parkingSpaces() > 0) parts.add(prop.parkingSpaces() + " vaga(s)");
        if (prop.totalArea() != null) parts.add(prop.totalArea().stripTrailingZeros().toPlainString() + " m²");
        parts.add("Corretor: " + prop.broker().name());
        return String.join(" • ", parts);
    }
}
