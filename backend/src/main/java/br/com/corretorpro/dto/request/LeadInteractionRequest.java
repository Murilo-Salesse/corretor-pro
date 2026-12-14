package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.LeadInteractionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LeadInteractionRequest(
        @NotNull(message = "Tipo da interação é obrigatório")
        LeadInteractionType type,

        @NotBlank(message = "Descrição da interação é obrigatória")
        @Size(max = 2000, message = "Máximo de 2000 caracteres")
        String content
) {}
