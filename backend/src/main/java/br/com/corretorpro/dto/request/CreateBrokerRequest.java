package br.com.corretorpro.dto.request;

import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.BrokerRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Used by an ADMIN to create a broker account.
 * "role" is optional and defaults to BROKER.
 */
public record CreateBrokerRequest(
        @NotBlank @Size(max = 150) String name,
        @NotBlank @Email @Size(max = 150) String email,
        @NotBlank @Size(min = 8, max = 72) String password, // BCrypt ignores bytes after 72
        @Size(max = 20) String phone,
        @Size(max = 20) String creci,
        BrokerRole role,
        BrokerPlan plan
) {
}
