package br.com.corretorpro.entity;

import br.com.corretorpro.entity.enums.LeadSource;
import br.com.corretorpro.entity.enums.LeadStage;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "lead")
public class Lead extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "broker_id", nullable = false)
    private Broker broker;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id")
    private Property property;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 30)
    private String phone;

    @Column(length = 150)
    private String email;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private LeadStage stage = LeadStage.NEW;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private LeadSource source = LeadSource.MANUAL;

    @Column(columnDefinition = "TEXT")
    private String notes;

    // ---- desired criteria (for match) ----
    @Enumerated(EnumType.STRING)
    @Column(name = "desired_purpose", length = 20)
    private PropertyPurpose desiredPurpose;

    @Enumerated(EnumType.STRING)
    @Column(name = "desired_type", length = 30)
    private PropertyType desiredType;

    @Column(name = "max_budget", precision = 14, scale = 2)
    private BigDecimal maxBudget;

    @Column(name = "desired_city", length = 100)
    private String desiredCity;

    @Column(name = "min_bedrooms")
    private Integer minBedrooms;
}
