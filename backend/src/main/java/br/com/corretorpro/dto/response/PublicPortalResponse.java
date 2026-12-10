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
            String instagram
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
                    broker.getInstagram()
            );
        }
    }
}
