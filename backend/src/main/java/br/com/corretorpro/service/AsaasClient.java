package br.com.corretorpro.service;

import br.com.corretorpro.exception.BadRequestException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

/**
 * Minimal HTTP client for Asaas v3 REST API (Sandbox & Production).
 * Reads ASAAS_API_KEY and ASAAS_BASE_URL from environment variables.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AsaasClient {

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();

    @Value("${app.asaas.api-key:}")
    private String apiKey;

    @Value("${app.asaas.base-url:https://api-sandbox.asaas.com/v3}")
    private String baseUrl;

    public boolean isConfigured() {
        return StringUtils.hasText(apiKey);
    }

    public String createCustomer(String name, String email, String phone, String cpfCnpj) {
        requireConfigured();
        Map<String, Object> body = new HashMap<>();
        body.put("name", name);
        body.put("email", email);
        if (StringUtils.hasText(phone)) {
            body.put("mobilePhone", phone.replaceAll("\\D", ""));
        }
        if (StringUtils.hasText(cpfCnpj)) {
            body.put("cpfCnpj", cpfCnpj.replaceAll("\\D", ""));
        }

        JsonNode res = post("/customers", body);
        String id = res.path("id").asText(null);
        if (!StringUtils.hasText(id)) {
            throw new BadRequestException("Não foi possível criar cliente no Asaas");
        }
        return id;
    }

    public CreatedSubscription createSubscription(
            String customerId,
            String description,
            BigDecimal value,
            LocalDate nextDueDate,
            String billingType
    ) {
        requireConfigured();
        Map<String, Object> body = new HashMap<>();
        body.put("customer", customerId);
        body.put("billingType", StringUtils.hasText(billingType) ? billingType : "UNDEFINED");
        body.put("value", value);
        body.put("nextDueDate", nextDueDate.toString());
        body.put("cycle", "MONTHLY");
        body.put("description", description);

        JsonNode res = post("/subscriptions", body);
        String subId = res.path("id").asText(null);
        if (!StringUtils.hasText(subId)) {
            throw new BadRequestException("Não foi possível criar assinatura no Asaas");
        }

        // Fetch the first generated payment to get the checkout invoiceUrl
        String invoiceUrl = fetchFirstInvoiceUrl(subId);
        return new CreatedSubscription(subId, invoiceUrl);
    }

    public void cancelSubscription(String subscriptionId) {
        if (!isConfigured() || !StringUtils.hasText(subscriptionId)) return;
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/subscriptions/" + subscriptionId))
                    .header("access_token", apiKey)
                    .DELETE()
                    .build();
            httpClient.send(req, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            log.warn("Failed to cancel Asaas subscription {}: {}", subscriptionId, e.getMessage());
        }
    }

    private String fetchFirstInvoiceUrl(String subscriptionId) {
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/subscriptions/" + subscriptionId + "/payments?limit=1"))
                    .header("access_token", apiKey)
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode data = root.path("data");
                if (data.isArray() && !data.isEmpty()) {
                    return data.get(0).path("invoiceUrl").asText(null);
                }
            }
        } catch (Exception e) {
            log.warn("Could not fetch first invoice URL for subscription {}: {}", subscriptionId, e.getMessage());
        }
        return null;
    }

    private JsonNode post(String path, Map<String, Object> payload) {
        try {
            String json = objectMapper.writeValueAsString(payload);
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + path))
                    .header("access_token", apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                return objectMapper.readTree(response.body());
            }
            log.error("Asaas API error {} {}: {}", response.statusCode(), path, response.body());
            String errorMsg = extractAsaasError(response.body());
            throw new BadRequestException(errorMsg != null ? errorMsg : "Erro ao comunicar com o Asaas");
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Asaas HTTP failure on {}: {}", path, e.getMessage());
            throw new BadRequestException("Falha de conexão com o gateway de pagamento Asaas");
        }
    }

    private String extractAsaasError(String body) {
        try {
            JsonNode root = objectMapper.readTree(body);
            JsonNode errors = root.path("errors");
            if (errors.isArray() && !errors.isEmpty()) {
                return errors.get(0).path("description").asText(null);
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    private void requireConfigured() {
        if (!isConfigured()) {
            throw new BadRequestException("Gateway de pagamento Asaas ainda não configurado (ASAAS_API_KEY ausente)");
        }
    }

    public record CreatedSubscription(String subscriptionId, String paymentLink) {}
}
