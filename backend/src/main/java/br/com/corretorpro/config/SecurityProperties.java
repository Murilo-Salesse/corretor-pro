package br.com.corretorpro.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;
import java.util.List;

/**
 * Binds the "app.security" section of application.yml.
 */
@ConfigurationProperties(prefix = "app.security")
public record SecurityProperties(Jwt jwt, Cors cors) {

    public record Jwt(String secret, String issuer, Duration expiration) {
    }

    public record Cors(List<String> allowedOrigins) {
    }
}
