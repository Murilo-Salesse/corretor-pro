package br.com.corretorpro.service;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.SubscriptionStatus;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.WebhookEventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SubscriptionServiceTest {

    @Mock BrokerRepository brokerRepository;
    @Mock WebhookEventRepository webhookEventRepository;
    @Mock AsaasClient asaasClient;

    @InjectMocks SubscriptionService subscriptionService;

    @BeforeEach
    void setup() {
        ReflectionTestUtils.setField(subscriptionService, "trialDays", 5);
        ReflectionTestUtils.setField(subscriptionService, "overdueGraceDays", 7);
    }

    @Test
    void shouldActivateBrokerOnPaymentConfirmedWebhook() {
        Broker broker = new Broker();
        broker.setEmail("pro@kaza.local");
        broker.setPlan(BrokerPlan.PRO);
        broker.setAsaasSubscriptionId("sub_123");
        broker.setSubscriptionStatus(SubscriptionStatus.TRIAL);

        when(webhookEventRepository.existsById("evt_1")).thenReturn(false);
        when(brokerRepository.findByAsaasSubscriptionId("sub_123")).thenReturn(Optional.of(broker));

        subscriptionService.handleWebhook("evt_1", "PAYMENT_CONFIRMED", "sub_123", "cus_1", LocalDate.now().plusDays(30), "https://asaas.com/inv/1");

        assertThat(broker.getSubscriptionStatus()).isEqualTo(SubscriptionStatus.ACTIVE);
        assertThat(broker.isActive()).isTrue();
        assertThat(broker.getOverdueSince()).isNull();
        verify(brokerRepository).save(broker);
    }

    @Test
    void shouldIgnoreDuplicateWebhookEventIdempotently() {
        when(webhookEventRepository.existsById("evt_dup")).thenReturn(true);

        subscriptionService.handleWebhook("evt_dup", "PAYMENT_CONFIRMED", "sub_123", "cus_1", LocalDate.now(), null);

        verify(brokerRepository, never()).save(any());
    }

    @Test
    void shouldBlockBrokerAfter7DaysOverdueGracePeriod() {
        Broker broker = new Broker();
        broker.setEmail("late@kaza.local");
        broker.setAsaasSubscriptionId("sub_late");
        broker.setActive(true);
        broker.setOverdueSince(LocalDate.now().minusDays(7));

        when(webhookEventRepository.existsById("evt_overdue")).thenReturn(false);
        when(brokerRepository.findByAsaasSubscriptionId("sub_late")).thenReturn(Optional.of(broker));

        subscriptionService.handleWebhook("evt_overdue", "PAYMENT_OVERDUE", "sub_late", "cus_2", LocalDate.now().minusDays(7), null);

        assertThat(broker.getSubscriptionStatus()).isEqualTo(SubscriptionStatus.OVERDUE);
        assertThat(broker.isActive()).isFalse();
    }
}
