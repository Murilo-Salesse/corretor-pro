package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.PropertyRequest;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.PropertyPhotoRepository;
import br.com.corretorpro.repository.PropertyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PropertyServiceTest {

    @Mock PropertyRepository propertyRepository;
    @Mock PropertyPhotoRepository photoRepository;
    @Mock BrokerRepository brokerRepository;
    @Mock NearbyPoiService nearbyPoiService;
    @Mock TeamService teamService;

    @InjectMocks PropertyService propertyService;

    @Test
    void shouldBlockEssentialBrokerAt300PropertyLimit() {
        UUID brokerId = UUID.randomUUID();
        Broker essential = new Broker();
        ReflectionTestUtils.setField(essential, "id", brokerId);
        essential.setPlan(BrokerPlan.ESSENTIAL);

        when(teamService.resolveTargetBroker(brokerId, null)).thenReturn(essential);
        when(propertyRepository.countByBrokerId(brokerId)).thenReturn(300L);

        PropertyRequest req = new PropertyRequest(
                null, "Casa Teste", "Desc", PropertyType.HOUSE, PropertyPurpose.SALE, PropertyStatus.AVAILABLE,
                null, new BigDecimal("350000"), null, null, null,
                3, 1, 2, 2, new BigDecimal("200"), new BigDecimal("140"), false, true,
                List.of(), List.of(), null, null, null, null, "Centro", "Birigui", "SP", null, null
        );

        assertThatThrownBy(() -> propertyService.create(brokerId, req))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Limite de 300 imóveis");
    }

    @Test
    void shouldRejectSalePropertyWithoutSalePrice() {
        UUID brokerId = UUID.randomUUID();
        PropertyRequest req = new PropertyRequest(
                null, "Casa Sem Preço", "Desc", PropertyType.HOUSE, PropertyPurpose.SALE, PropertyStatus.AVAILABLE,
                null, BigDecimal.ZERO, null, null, null,
                3, 1, 2, 2, new BigDecimal("200"), new BigDecimal("140"), false, true,
                List.of(), List.of(), null, null, null, null, "Centro", "Birigui", "SP", null, null
        );

        assertThatThrownBy(() -> propertyService.create(brokerId, req))
                .isInstanceOf(BadRequestException.class);
    }
}
