package br.com.corretorpro.service;

import br.com.corretorpro.entity.PlanPricing;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.repository.PlanPricingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PlanPricingService {

    private final PlanPricingRepository repository;

    public record PlanPricingResponse(
            BrokerPlan planKey,
            String displayName,
            BigDecimal monthlyPrice,
            BigDecimal yearlyPrice,
            boolean customQuote
    ) {
        public static PlanPricingResponse from(PlanPricing entity) {
            return new PlanPricingResponse(
                    entity.getPlanKey(),
                    entity.getDisplayName(),
                    entity.getMonthlyPrice(),
                    entity.getYearlyPrice(),
                    entity.isCustomQuote()
            );
        }
    }

    public record PlanPricingItemRequest(
            BrokerPlan planKey,
            BigDecimal monthlyPrice,
            BigDecimal yearlyPrice,
            boolean customQuote
    ) {}

    @Transactional(readOnly = true)
    public List<PlanPricingResponse> listAll() {
        List<BrokerPlan> order = List.of(BrokerPlan.ESSENTIAL, BrokerPlan.PRO, BrokerPlan.ENTERPRISE);
        return repository.findAll().stream()
                .sorted(Comparator.comparingInt(p -> order.indexOf(p.getPlanKey())))
                .map(PlanPricingResponse::from)
                .toList();
    }

    @Transactional
    public List<PlanPricingResponse> updateAll(List<PlanPricingItemRequest> items) {
        if (items == null || items.isEmpty()) {
            throw new BadRequestException("Informe ao menos um plano para atualizar");
        }

        for (PlanPricingItemRequest item : items) {
            if (item.planKey() == null) {
                throw new BadRequestException("Chave do plano é obrigatória");
            }
            if (item.monthlyPrice() == null || item.monthlyPrice().compareTo(BigDecimal.ZERO) < 0) {
                throw new BadRequestException("Valor mensal inválido para " + item.planKey());
            }
            if (item.yearlyPrice() == null || item.yearlyPrice().compareTo(BigDecimal.ZERO) < 0) {
                throw new BadRequestException("Valor anual inválido para " + item.planKey());
            }

            PlanPricing entity = repository.findById(item.planKey()).orElseGet(() -> {
                PlanPricing created = new PlanPricing();
                created.setPlanKey(item.planKey());
                created.setDisplayName(defaultName(item.planKey()));
                return created;
            });

            entity.setMonthlyPrice(item.monthlyPrice());
            entity.setYearlyPrice(item.yearlyPrice());
            entity.setCustomQuote(item.customQuote());
            entity.setUpdatedAt(OffsetDateTime.now());
            repository.save(entity);
        }

        return listAll();
    }

    private String defaultName(BrokerPlan plan) {
        return switch (plan) {
            case ESSENTIAL -> "Essencial";
            case PRO -> "Profissional";
            case ENTERPRISE -> "Imobiliária";
        };
    }
}
