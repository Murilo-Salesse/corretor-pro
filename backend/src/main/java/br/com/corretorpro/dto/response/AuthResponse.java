package br.com.corretorpro.dto.response;

import java.time.Instant;

public record AuthResponse(
        String accessToken,
        String tokenType,
        Instant expiresAt,
        BrokerResponse broker
) {
    public static AuthResponse bearer(String accessToken, Instant expiresAt, BrokerResponse broker) {
        return new AuthResponse(accessToken, "Bearer", expiresAt, broker);
    }
}
