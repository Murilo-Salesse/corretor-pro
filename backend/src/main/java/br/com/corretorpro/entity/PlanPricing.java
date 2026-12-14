package br.com.corretorpro.entity;

import br.com.corretorpro.entity.enums.BrokerPlan;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "plan_pricing")
public class PlanPricing {

    @Id
    @Enumerated(EnumType.STRING)
    @Column(name = "plan_key", length = 20, nullable = false)
    private BrokerPlan planKey;

    @Column(name = "display_name", length = 60, nullable = false)
    private String displayName;

    @Column(name = "monthly_price", precision = 10, scale = 2, nullable = false)
    private BigDecimal monthlyPrice;

    @Column(name = "yearly_price", precision = 10, scale = 2, nullable = false)
    private BigDecimal yearlyPrice;

    @Column(name = "custom_quote", nullable = false)
    private boolean customQuote;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();
}
