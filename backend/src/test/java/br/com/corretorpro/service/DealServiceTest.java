package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.DealRequest;
import br.com.corretorpro.dto.response.DealResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Deal;
import br.com.corretorpro.entity.enums.DealStatus;
import br.com.corretorpro.entity.enums.DealType;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.DealRepository;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DealServiceTest {

    @Mock DealRepository dealRepository;
    @Mock BrokerRepository brokerRepository;
    @Mock PropertyRepository propertyRepository;
    @Mock LeadRepository leadRepository;

    @InjectMocks DealService dealService;

    @Test
    void shouldCalculateDirectSaleCommission() {
        UUID brokerId = UUID.randomUUID();
        Broker broker = new Broker();
        ReflectionTestUtils.setField(broker, "id", brokerId);

        when(brokerRepository.findById(brokerId)).thenReturn(Optional.of(broker));
        when(dealRepository.saveAndFlush(any(Deal.class))).thenAnswer(inv -> inv.getArgument(0));

        DealRequest req = new DealRequest(
                "Casa Centro", DealType.SALE, null, null, "João",
                new BigDecimal("500000.00"), new BigDecimal("6.00"),
                false, 1, new BigDecimal("100.00"), DealStatus.PENDING, LocalDate.now(), null
        );

        DealResponse res = dealService.create(brokerId, req);

        assertThat(res.commissionValue()).isEqualByComparingTo("30000.00");
        assertThat(res.participantsCount()).isEqualTo(1);
        assertThat(res.partnerSplit()).isFalse();
    }

    @Test
    void shouldCalculateMultiBrokerPartnershipSplitFor8Brokers() {
        UUID brokerId = UUID.randomUUID();
        Broker broker = new Broker();
        ReflectionTestUtils.setField(broker, "id", brokerId);

        when(brokerRepository.findById(brokerId)).thenReturn(Optional.of(broker));
        when(dealRepository.saveAndFlush(any(Deal.class))).thenAnswer(inv -> inv.getArgument(0));

        // Fazenda R$ 4.000.000 * 6% = R$ 240.000 gross; 8 brokers -> 12.5% = R$ 30.000
        DealRequest req = new DealRequest(
                "Fazenda Santa Luzia", DealType.SALE, null, null, "Agro Ltda",
                new BigDecimal("4000000.00"), new BigDecimal("6.00"),
                true, 8, new BigDecimal("12.50"), DealStatus.PENDING, LocalDate.now(), null
        );

        DealResponse res = dealService.create(brokerId, req);

        assertThat(res.commissionValue()).isEqualByComparingTo("30000.00");
        assertThat(res.participantsCount()).isEqualTo(8);
        assertThat(res.mySharePercent()).isEqualByComparingTo("12.50");
        assertThat(res.partnerSplit()).isTrue();
    }

    @Test
    void shouldEnforceAgencyCommissionRateForTeamMembers() {
        UUID memberId = UUID.randomUUID();
        Broker member = new Broker();
        ReflectionTestUtils.setField(member, "id", memberId);
        member.setAgencyId(UUID.randomUUID());
        member.setDefaultCommissionRate(new BigDecimal("2.50")); // Agency set 2.5%

        when(brokerRepository.findById(memberId)).thenReturn(Optional.of(member));
        when(dealRepository.saveAndFlush(any(Deal.class))).thenAnswer(inv -> inv.getArgument(0));

        // Even if request tries to send 10%, backend enforces 2.5%
        DealRequest req = new DealRequest(
                "Apartamento", DealType.SALE, null, null, "Maria",
                new BigDecimal("400000.00"), new BigDecimal("10.00"),
                false, 1, new BigDecimal("100.00"), DealStatus.PENDING, LocalDate.now(), null
        );

        DealResponse res = dealService.create(memberId, req);

        assertThat(res.commissionRate()).isEqualByComparingTo("2.50");
        assertThat(res.commissionValue()).isEqualByComparingTo("10000.00");
    }
}
