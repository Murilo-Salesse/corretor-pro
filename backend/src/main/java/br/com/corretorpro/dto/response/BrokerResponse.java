package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.enums.BrokerRole;

import java.time.OffsetDateTime;
import java.util.UUID;

public record BrokerResponse(
        UUID id,
        String name,
        String email,
        String phone,
        String creci,
        BrokerRole role,
        boolean active,
        boolean mustChangePassword,
        OffsetDateTime createdAt
) {
    public static BrokerResponse from(Broker broker) {
        return new BrokerResponse(
                broker.getId(),
                broker.getName(),
                broker.getEmail(),
                broker.getPhone(),
                broker.getCreci(),
                broker.getRole(),
                broker.isActive(),
                broker.isMustChangePassword(),
                broker.getCreatedAt()
        );
    }
}
