package br.com.corretorpro.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Submitted by a visitor on a public property page. */
public record PublicLeadRequest(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Size(max = 30) String phone,
        @Email @Size(max = 150) String email,
        @Size(max = 1000) String message
) {
}
