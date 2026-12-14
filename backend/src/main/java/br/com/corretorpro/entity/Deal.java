package br.com.corretorpro.entity;

import br.com.corretorpro.entity.enums.DealStatus;
import br.com.corretorpro.entity.enums.DealType;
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
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "deal")
public class Deal extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "broker_id", nullable = false)
    private Broker broker;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id")
    private Property property;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id")
    private Lead lead;

    @Column(nullable = false, length = 200)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "deal_type", nullable = false, length = 20)
    private DealType dealType = DealType.SALE;

    @Column(name = "client_name", length = 150)
    private String clientName;

    @Column(name = "deal_value", nullable = false, precision = 14, scale = 2)
    private BigDecimal dealValue;

    @Column(name = "commission_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal commissionRate;

    @Column(name = "commission_value", nullable = false, precision = 14, scale = 2)
    private BigDecimal commissionValue;

    @Column(name = "partner_split", nullable = false)
    private boolean partnerSplit = false;

    @Column(name = "participants_count", nullable = false)
    private int participantsCount = 1;

    @Column(name = "my_share_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal mySharePercent = new BigDecimal("100.00");

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DealStatus status = DealStatus.PENDING;

    @Column(name = "closed_at", nullable = false)
    private LocalDate closedAt;

    @Column(name = "received_at")
    private LocalDate receivedAt;

    @Column(columnDefinition = "TEXT")
    private String notes;
}
