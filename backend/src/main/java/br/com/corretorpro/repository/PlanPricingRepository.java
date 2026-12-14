package br.com.corretorpro.repository;

import br.com.corretorpro.entity.PlanPricing;
import br.com.corretorpro.entity.enums.BrokerPlan;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlanPricingRepository extends JpaRepository<PlanPricing, BrokerPlan> {
}
