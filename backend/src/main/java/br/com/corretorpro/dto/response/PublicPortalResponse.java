package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Broker;

import java.util.UUID;

/**
 * Public portal payload for a broker: public contact + branding + AVAILABLE properties.
 */
public record PublicPortalResponse(
        PublicBrokerProfile broker,
        PageResponse<PropertySummaryResponse> properties
) {
    public record PublicBrokerProfile(
            UUID id,
            String name,
            String phone,
            String creci,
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
            String attendantsJson,
            String seoTitle,
            String seoDescription,
            String seoKeywords,
            String seoSecondaryCities,
            String ogImageUrl,
            String googleAnalyticsId,
            String metaPixelId
    ) {
        public static PublicBrokerProfile from(Broker broker) {
            return new PublicBrokerProfile(
                    broker.getId(),
                    broker.getName(),
                    broker.getPhone(),
                    broker.getCreci(),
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
                    broker.getAttendantsJson(),
                    broker.getSeoTitle(),
                    broker.getSeoDescription(),
                    broker.getSeoKeywords(),
                    broker.getSeoSecondaryCities(),
                    broker.getOgImageUrl(),
                    broker.getGoogleAnalyticsId(),
                    broker.getMetaPixelId()
            );
        }
    }
}
