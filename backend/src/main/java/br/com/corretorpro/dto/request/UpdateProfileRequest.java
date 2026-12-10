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
        @Size(max = 100) String instagram
) {
}
