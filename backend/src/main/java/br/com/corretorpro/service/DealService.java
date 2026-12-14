package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.DealRequest;
import br.com.corretorpro.dto.response.DealResponse;
import br.com.corretorpro.dto.response.FinanceSummaryResponse;
import br.com.corretorpro.dto.response.FinanceSummaryResponse.MonthlyCommissionPoint;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Deal;
import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.enums.DealStatus;
import br.com.corretorpro.entity.enums.LeadStage;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.DealRepository;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DealService {

    private static final DateTimeFormatter MONTH_LABEL_FMT =
            DateTimeFormatter.ofPattern("MMM/yy", Locale.forLanguageTag("pt-BR"));

    private final DealRepository dealRepository;
    private final BrokerRepository brokerRepository;
    private final PropertyRepository propertyRepository;
    private final LeadRepository leadRepository;

    @Transactional(readOnly = true)
    public FinanceSummaryResponse getSummary(UUID brokerId) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));

        List<Deal> deals = dealRepository.findAllByBrokerIdOrderByClosedAtDescCreatedAtDesc(brokerId);
        List<Lead> leads = leadRepository.findAllByBrokerIdOrderByCreatedAtDesc(brokerId);

        YearMonth currentMonth = YearMonth.now();
        int currentYear = currentMonth.getYear();

        BigDecimal monthVgv = BigDecimal.ZERO;
        BigDecimal yearVgv = BigDecimal.ZERO;
        BigDecimal monthReceived = BigDecimal.ZERO;
        BigDecimal totalPending = BigDecimal.ZERO;
        BigDecimal yearReceived = BigDecimal.ZERO;

        for (Deal d : deals) {
            YearMonth closedYm = YearMonth.from(d.getClosedAt());
            if (closedYm.equals(currentMonth)) {
                monthVgv = monthVgv.add(d.getDealValue());
            }
            if (closedYm.getYear() == currentYear) {
                yearVgv = yearVgv.add(d.getDealValue());
            }

            if (d.getStatus() == DealStatus.RECEIVED) {
                LocalDate refDate = d.getReceivedAt() != null ? d.getReceivedAt() : d.getClosedAt();
                YearMonth recYm = YearMonth.from(refDate);
                if (recYm.equals(currentMonth)) {
                    monthReceived = monthReceived.add(d.getCommissionValue());
                }
                if (recYm.getYear() == currentYear) {
                    yearReceived = yearReceived.add(d.getCommissionValue());
                }
            } else {
                totalPending = totalPending.add(d.getCommissionValue());
            }
        }

        // Build last 6 months series
        List<MonthlyCommissionPoint> series = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = currentMonth.minusMonths(i);
            BigDecimal rec = BigDecimal.ZERO;
            BigDecimal pend = BigDecimal.ZERO;
            for (Deal d : deals) {
                LocalDate refDate = d.getStatus() == DealStatus.RECEIVED && d.getReceivedAt() != null
                        ? d.getReceivedAt()
                        : d.getClosedAt();
                if (YearMonth.from(refDate).equals(ym)) {
                    if (d.getStatus() == DealStatus.RECEIVED) {
                        rec = rec.add(d.getCommissionValue());
                    } else {
                        pend = pend.add(d.getCommissionValue());
                    }
                }
            }
            String rawLabel = ym.atDay(1).format(MONTH_LABEL_FMT).replace(".", "");
            String label = rawLabel.substring(0, 1).toUpperCase(Locale.ROOT) + rawLabel.substring(1);
            series.add(new MonthlyCommissionPoint(label, rec, pend));
        }

        int totalLeads = leads.size();
        long wonLeads = leads.stream().filter(l -> l.getStage() == LeadStage.CLOSED_WON).count();
        int closedCount = Math.max(deals.size(), (int) wonLeads);
        double conversionRate = totalLeads > 0
                ? Math.min(100.0, Math.round((closedCount * 1000.0) / totalLeads) / 10.0)
                : 0.0;

        return new FinanceSummaryResponse(
                monthVgv,
                yearVgv,
                monthReceived,
                totalPending,
                yearReceived,
                broker.getMonthlyCommissionGoal(),
                conversionRate,
                deals.size(),
                totalLeads,
                series,
                deals.stream().map(DealResponse::from).toList()
        );
    }

    @Transactional
    public DealResponse create(UUID brokerId, DealRequest request) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));

        Property property = null;
        if (request.propertyId() != null) {
            property = propertyRepository.findByIdAndBrokerId(request.propertyId(), brokerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));
        }

        Lead lead = null;
        if (request.leadId() != null) {
            lead = leadRepository.findByIdAndBrokerId(request.leadId(), brokerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado"));
        }

        // Team members cannot override their agency-defined commission rate
        BigDecimal effectiveRate = broker.getAgencyId() != null
                ? (broker.getDefaultCommissionRate() != null ? broker.getDefaultCommissionRate() : new BigDecimal("3.00"))
                : request.commissionRate();

        int participants = request.participantsCount() != null && request.participantsCount() >= 1
                ? request.participantsCount()
                : (request.partnerSplit() ? 2 : 1);

        BigDecimal myShare = request.mySharePercent() != null && request.mySharePercent().compareTo(BigDecimal.ZERO) > 0
                ? request.mySharePercent()
                : (participants > 1
                    ? BigDecimal.valueOf(100).divide(BigDecimal.valueOf(participants), 2, RoundingMode.HALF_UP)
                    : new BigDecimal("100.00"));

        BigDecimal grossCommission = request.dealValue()
                .multiply(effectiveRate)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal commission = grossCommission
                .multiply(myShare)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        DealStatus status = request.status() != null ? request.status() : DealStatus.PENDING;

        Deal deal = new Deal();
        deal.setBroker(broker);
        deal.setProperty(property);
        deal.setLead(lead);
        deal.setTitle(request.title().trim());
        deal.setDealType(request.dealType());
        deal.setClientName(StringUtils.hasText(request.clientName())
                ? request.clientName().trim()
                : (lead != null ? lead.getName() : null));
        deal.setDealValue(request.dealValue());
        deal.setCommissionRate(effectiveRate);
        deal.setCommissionValue(commission);
        deal.setPartnerSplit(participants > 1);
        deal.setParticipantsCount(participants);
        deal.setMySharePercent(myShare);
        deal.setStatus(status);
        deal.setClosedAt(request.closedAt());
        deal.setReceivedAt(status == DealStatus.RECEIVED ? LocalDate.now() : null);
        deal.setNotes(StringUtils.hasText(request.notes()) ? request.notes().trim() : null);

        return DealResponse.from(dealRepository.saveAndFlush(deal));
    }

    @Transactional
    public DealResponse updateStatus(UUID brokerId, UUID dealId, DealStatus status) {
        Deal deal = dealRepository.findByIdAndBrokerId(dealId, brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Fechamento não encontrado"));
        deal.setStatus(status);
        deal.setReceivedAt(status == DealStatus.RECEIVED ? LocalDate.now() : null);
        return DealResponse.from(dealRepository.saveAndFlush(deal));
    }

    @Transactional
    public void delete(UUID brokerId, UUID dealId) {
        Deal deal = dealRepository.findByIdAndBrokerId(dealId, brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Fechamento não encontrado"));
        dealRepository.delete(deal);
    }

    @Transactional
    public void updateMonthlyGoal(UUID brokerId, BigDecimal goal) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        broker.setMonthlyCommissionGoal(goal != null && goal.compareTo(BigDecimal.ZERO) > 0 ? goal : null);
        brokerRepository.save(broker);
    }
}
