package br.com.corretorpro.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PropertyPhotoRequest(
        @NotBlank @Size(max = 500) String url,
        @Size(max = 150) String caption,
        @Min(0) Integer position,
        Boolean cover
) {
}
