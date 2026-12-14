package br.com.corretorpro.service;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.BrokerRole;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.DealRepository;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TeamServiceTest {

    @Mock BrokerRepository brokerRepository;
    @Mock PropertyRepository propertyRepository;
    @Mock LeadRepository leadRepository;
    @Mock DealRepository dealRepository;
    @Mock PasswordEncoder passwordEncoder;

    @InjectMocks TeamService teamService;

    @Test
    void shouldBlockNonEnterpriseBrokerFromManagingTeam() {
        UUID proId = UUID.randomUUID();
        Broker pro = new Broker();
        ReflectionTestUtils.setField(pro, "id", proId);
        pro.setPlan(BrokerPlan.PRO);
        pro.setRole(BrokerRole.BROKER);

        when(brokerRepository.findById(proId)).thenReturn(Optional.of(pro));

        assertThatThrownBy(() -> teamService.listMembers(proId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("plano Imobiliária");
    }

    @Test
    void shouldBlockTeamMemberFromManagingTeam() {
        UUID memberId = UUID.randomUUID();
        Broker member = new Broker();
        ReflectionTestUtils.setField(member, "id", memberId);
        member.setPlan(BrokerPlan.ENTERPRISE);
        member.setRole(BrokerRole.BROKER);
        member.setAgencyId(UUID.randomUUID());

        when(brokerRepository.findById(memberId)).thenReturn(Optional.of(member));

        assertThatThrownBy(() -> teamService.listMembers(memberId))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("gestor da imobiliária");
    }
}
