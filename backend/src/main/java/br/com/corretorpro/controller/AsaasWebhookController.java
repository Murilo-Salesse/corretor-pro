package br.com.corretorpro.controller;

import br.com.corretorpro.service.SubscriptionService;
import tools.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/**
 * Public webhook endpoint for Asaas payment/subscription events.
 * Validates the shared secret sent in header "asaas-access-token".
 */
@Slf4j
@RestController
@RequestMapping("/api/webhooks/asaas")
@RequiredArgsConstructor
public class AsaasWebhookController {

    private final SubscriptionService subscriptionService;

    @Value("${app.asaas.webhook-token:}")
    private String expectedWebhookToken;

    @PostMapping
    public ResponseEntity<Void> receive(
            @RequestHeader(value = "asaas-access-token", required = false) String token,
            @RequestBody JsonNode payload
    ) {
        // Fail-closed: reject if webhook token is not configured or does not match
        if (!StringUtils.hasText(expectedWebhookToken) || !expectedWebhookToken.equals(token)) {
            log.warn("Rejected Asaas webhook: missing or invalid access token");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String eventId = payload.path("id").asText(null);
        String event = payload.path("event").asText("");
        JsonNode payment = payload.path("payment");
        JsonNode subscription = payload.path("subscription");

        String subscriptionId = payment.path("subscription").asText(subscription.path("id").asText(null));
        String customerId = payment.path("customer").asText(subscription.path("customer").asText(null));
        String invoiceUrl = payment.path("invoiceUrl").asText(null);
        LocalDate dueDate = null;
        String dueDateStr = payment.path("dueDate").asText(null);
        if (StringUtils.hasText(dueDateStr)) {
            try {
                dueDate = LocalDate.parse(dueDateStr);
            } catch (Exception ignored) {
            }
        }

        subscriptionService.handleWebhook(eventId, event, subscriptionId, customerId, dueDate, invoiceUrl);
        return ResponseEntity.ok().build();
    }
}
