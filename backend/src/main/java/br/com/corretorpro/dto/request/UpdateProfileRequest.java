package br.com.corretorpro.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank @Size(max = 150) String name,
        @Size(max = 20) String phone,
        @Size(max = 20) String creci,
        @Pattern(regexp = "^$|^[a-z0-9-]+$", message = "Link deve conter apenas letras minúsculas, números e hífen")
        @Size(max = 80) String slug,
        @Size(max = 500) String logoUrl,
        @Size(max = 500) String bannerUrl,
        @Pattern(regexp = "^$|^#[0-9A-Fa-f]{6}$", message = "Cor inválida (use formato #RRGGBB)")
        String primaryColor,
        @Size(max = 1000) String bio,
        @Size(max = 100) String instagram,
        @Size(max = 255) String facebook,
        @Size(max = 255) String youtube,
        @Size(max = 255) String linkedin,
        @Size(max = 255) String tiktok,
        @Size(max = 255) String website,
        @Size(max = 100) String city,
        @Pattern(regexp = "^$|^[A-Za-z]{2}$", message = "UF deve conter 2 letras") String state,
        @Size(max = 200) String businessHours,
        @Size(max = 500) String aboutPhotoUrl,
        Integer startedYear,
        @Size(max = 255) String customDomain,
        String attendantsJson,
        @Size(max = 120) String seoTitle,
        @Size(max = 250) String seoDescription,
        @Size(max = 1000) String seoKeywords,
        @Size(max = 500) String seoSecondaryCities,
        @Size(max = 500) String ogImageUrl,
        @Size(max = 60) String googleAnalyticsId,
        @Size(max = 60) String metaPixelId
) {
}
