package br.com.corretorpro.service;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.WebhookEvent;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.SubscriptionStatus;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.WebhookEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final BrokerRepository brokerRepository;
    private final WebhookEventRepository webhookEventRepository;
    private final AsaasClient asaasClient;

    @Value("${app.asaas.trial-days:5}")
    private int trialDays;

    @Value("${app.asaas.overdue-grace-days:7}")
    private int overdueGraceDays;

    public BigDecimal priceForPlan(BrokerPlan plan) {
        return switch (plan) {
            case ESSENTIAL -> new BigDecimal("69.00");
            case PRO -> new BigDecimal("149.00");
            case ENTERPRISE -> new BigDecimal("299.00");
        };
    }

    @Transactional(readOnly = true)
    public SubscriptionInfo getMySubscription(UUID brokerId) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        return toInfo(broker);
    }

    @Transactional
    public SubscriptionInfo subscribe(UUID brokerId, BrokerPlan plan, String cpfCnpj, String billingType) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));

        if (broker.getAgencyId() != null) {
            throw new BadRequestException("A assinatura é gerenciada pelo gestor da sua imobiliária");
        }
        String cleanDoc = cpfCnpj != null ? cpfCnpj.replaceAll("\\D", "") : "";
        if (cleanDoc.length() != 11 && cleanDoc.length() != 14) {
            throw new BadRequestException("Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido");
        }
        broker.setCpfCnpj(cleanDoc);

        if (!StringUtils.hasText(broker.getAsaasCustomerId())) {
            String customerId = asaasClient.createCustomer(
                    broker.getName(), broker.getEmail(), broker.getPhone(), cleanDoc
            );
            broker.setAsaasCustomerId(customerId);
        }

        // Cancel previous subscription if switching plans
        if (StringUtils.hasText(broker.getAsaasSubscriptionId())) {
            asaasClient.cancelSubscription(broker.getAsaasSubscriptionId());
        }

        LocalDate firstDueDate = LocalDate.now().plusDays(trialDays);
        BigDecimal price = priceForPlan(plan);
        String desc = "Assinatura Kaza - Plano " + plan.name();

        AsaasClient.CreatedSubscription created = asaasClient.createSubscription(
                broker.getAsaasCustomerId(), desc, price, firstDueDate, billingType
        );

        broker.setPlan(plan);
        broker.setAsaasSubscriptionId(created.subscriptionId());
        broker.setPaymentLink(created.paymentLink());
        broker.setNextDueDate(firstDueDate);
        broker.setOverdueSince(null);
        broker.setSubscriptionStatus(SubscriptionStatus.TRIAL);
        broker.setActive(true);

        return toInfo(brokerRepository.saveAndFlush(broker));
    }

    @Transactional
    public SubscriptionInfo cancel(UUID brokerId) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        if (StringUtils.hasText(broker.getAsaasSubscriptionId())) {
            asaasClient.cancelSubscription(broker.getAsaasSubscriptionId());
        }
        broker.setSubscriptionStatus(SubscriptionStatus.CANCELLED);
        broker.setAsaasSubscriptionId(null);
        return toInfo(brokerRepository.saveAndFlush(broker));
    }

    @Transactional
    public void handleWebhook(String eventId, String event, String subscriptionId, String customerId, LocalDate dueDate, String invoiceUrl) {
        // Idempotency guard: ignore already-processed Asaas webhook events
        if (StringUtils.hasText(eventId)) {
            if (webhookEventRepository.existsById(eventId)) {
                log.info("Duplicate Asaas webhook event {} ({}) ignored (idempotent)", eventId, event);
                return;
            }
            webhookEventRepository.save(new WebhookEvent(eventId, event));
        }

        Broker broker = null;
        if (StringUtils.hasText(subscriptionId)) {
            broker = brokerRepository.findByAsaasSubscriptionId(subscriptionId).orElse(null);
        }
        if (broker == null && StringUtils.hasText(customerId)) {
            broker = brokerRepository.findByAsaasCustomerId(customerId).orElse(null);
        }
        if (broker == null) {
            log.info("Asaas webhook '{}' ignored: no broker matched sub={} cust={}", event, subscriptionId, customerId);
            return;
        }

        if (StringUtils.hasText(invoiceUrl)) {
            broker.setPaymentLink(invoiceUrl);
        }
        if (dueDate != null) {
            broker.setNextDueDate(dueDate);
        }

        switch (event) {
            case "PAYMENT_CONFIRMED", "PAYMENT_RECEIVED" -> {
                broker.setSubscriptionStatus(SubscriptionStatus.ACTIVE);
                broker.setOverdueSince(null);
                broker.setActive(true);
                log.info("Broker {} subscription ACTIVATED via Asaas webhook {}", broker.getEmail(), event);
            }
            case "PAYMENT_OVERDUE" -> {
                broker.setSubscriptionStatus(SubscriptionStatus.OVERDUE);
                if (broker.getOverdueSince() == null) {
                    broker.setOverdueSince(LocalDate.now());
                }
                long daysOverdue = ChronoUnit.DAYS.between(broker.getOverdueSince(), LocalDate.now());
                if (daysOverdue >= overdueGraceDays) {
                    broker.setActive(false);
                    log.warn("Broker {} BLOCKED after {} days overdue", broker.getEmail(), daysOverdue);
                }
            }
            case "SUBSCRIPTION_DELETED", "SUBSCRIPTION_INACTIVATED" -> {
                broker.setSubscriptionStatus(SubscriptionStatus.CANCELLED);
                log.info("Broker {} subscription CANCELLED via Asaas webhook {}", broker.getEmail(), event);
            }
            default -> log.debug("Unhandled Asaas webhook event: {}", event);
        }
        brokerRepository.save(broker);
    }

    private SubscriptionInfo toInfo(Broker broker) {
        long daysUntilDue = broker.getNextDueDate() != null
                ? ChronoUnit.DAYS.between(LocalDate.now(), broker.getNextDueDate())
                : 0;
        return new SubscriptionInfo(
                broker.getPlan() != null ? broker.getPlan() : BrokerPlan.PRO,
                broker.getSubscriptionStatus() != null ? broker.getSubscriptionStatus() : SubscriptionStatus.TRIAL,
                priceForPlan(broker.getPlan() != null ? broker.getPlan() : BrokerPlan.PRO),
                broker.getCpfCnpj(),
                broker.getNextDueDate(),
                broker.getOverdueSince(),
                broker.getPaymentLink(),
                daysUntilDue,
                trialDays,
                overdueGraceDays,
                asaasClient.isConfigured()
        );
    }

    public record SubscriptionInfo(
            BrokerPlan plan,
            SubscriptionStatus status,
            BigDecimal monthlyPrice,
            String cpfCnpj,
            LocalDate nextDueDate,
            LocalDate overdueSince,
            String paymentLink,
            long daysUntilDue,
            int trialDays,
            int overdueGraceDays,
            boolean asaasConfigured
    ) {}
}
