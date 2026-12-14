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
        String facebook,
        String youtube,
        String linkedin,
        String tiktok,
        String website,
        String city,
        String state,
        String businessHours,
        String aboutPhotoUrl,
        Integer startedYear,
        String customDomain,
        boolean customDomainVerified,
        UUID agencyId,
        java.math.BigDecimal defaultCommissionRate,
        String attendantsJson,
        String seoTitle,
        String seoDescription,
        String seoKeywords,
        String seoSecondaryCities,
        String ogImageUrl,
        String googleAnalyticsId,
        String metaPixelId,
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
                broker.getFacebook(),
                broker.getYoutube(),
                broker.getLinkedin(),
                broker.getTiktok(),
                broker.getWebsite(),
                broker.getCity(),
                broker.getState(),
                broker.getBusinessHours(),
                broker.getAboutPhotoUrl(),
                broker.getStartedYear(),
                broker.getCustomDomain(),
                broker.isCustomDomainVerified(),
                broker.getAgencyId(),
                broker.getDefaultCommissionRate(),
                broker.getAttendantsJson(),
                broker.getSeoTitle(),
                broker.getSeoDescription(),
                broker.getSeoKeywords(),
                broker.getSeoSecondaryCities(),
                broker.getOgImageUrl(),
                broker.getGoogleAnalyticsId(),
                broker.getMetaPixelId(),
                broker.getCreatedAt()
        );
    }
}
