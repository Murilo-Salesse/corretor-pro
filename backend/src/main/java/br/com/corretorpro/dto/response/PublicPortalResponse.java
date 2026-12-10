package br.com.corretorpro.dto.response;

import java.util.UUID;

/**
 * Public portal payload for a broker: public contact details + their AVAILABLE properties.
 */
public record PublicPortalResponse(
        PublicBrokerProfile broker,
        PageResponse<PropertySummaryResponse> properties
) {
    public record PublicBrokerProfile(UUID id, String name, String phone, String creci) {
    }
}
