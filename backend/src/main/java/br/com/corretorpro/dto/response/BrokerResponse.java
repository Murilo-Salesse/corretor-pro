package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.enums.BrokerPlan;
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
        BrokerPlan plan,
        boolean active,
        boolean mustChangePassword,
        String slug,
        String logoUrl,
        String bannerUrl,
        String primaryColor,
        String bio,
        String instagram,
        String city,
        String state,
        String businessHours,
        String aboutPhotoUrl,
        Integer startedYear,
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
                broker.getPlan() != null ? broker.getPlan() : BrokerPlan.PRO,
                broker.isActive(),
                broker.isMustChangePassword(),
                broker.getSlug(),
                broker.getLogoUrl(),
                broker.getBannerUrl(),
                broker.getPrimaryColor() != null ? broker.getPrimaryColor() : "#CFA041",
                broker.getBio(),
                broker.getInstagram(),
                broker.getCity(),
                broker.getState(),
                broker.getBusinessHours(),
                broker.getAboutPhotoUrl(),
                broker.getStartedYear(),
                broker.getCreatedAt()
        );
    }
}
