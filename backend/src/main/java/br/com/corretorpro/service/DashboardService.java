package br.com.corretorpro.service;

import br.com.corretorpro.dto.response.DashboardResponse;
import br.com.corretorpro.dto.response.DashboardResponse.TopPropertyItem;
import br.com.corretorpro.dto.response.FinanceSummaryResponse;
import br.com.corretorpro.dto.response.VisitResponse;
import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyPhoto;
import br.com.corretorpro.entity.Visit;
import br.com.corretorpro.entity.enums.LeadStage;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.VisitStatus;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyPhotoRepository;
import br.com.corretorpro.repository.PropertyRepository;
import br.com.corretorpro.repository.VisitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final PropertyRepository propertyRepository;
    private final PropertyPhotoRepository photoRepository;
    private final LeadRepository leadRepository;
    private final VisitRepository visitRepository;
    private final DealService dealService;
    private final TeamService teamService;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(UUID brokerId) {
        List<UUID> visibleIds = teamService.visibleBrokerIds(brokerId);
        List<Property> properties = propertyRepository.findAllByBrokerIdIn(visibleIds);
        List<Lead> leads = leadRepository.findAllByBrokerIdInOrderByCreatedAtDesc(visibleIds);
        List<Visit> visits = visitRepository.findAllByBrokerIdInOrderByScheduledAtAsc(visibleIds);
        FinanceSummaryResponse finance = dealService.getSummary(brokerId);

        long activeProperties = properties.stream()
                .filter(p -> p.getStatus() == PropertyStatus.AVAILABLE)
                .count();
        long totalViews = properties.stream()
                .mapToLong(Property::getViewsCount)
                .sum();

        long newLeads = leads.stream().filter(l -> l.getStage() == LeadStage.NEW).count();
        long activeLeads = leads.stream()
                .filter(l -> l.getStage() != LeadStage.CLOSED_WON && l.getStage() != LeadStage.CLOSED_LOST)
                .count();

        OffsetDateTime cutoff = OffsetDateTime.now().minusHours(1);
        List<VisitResponse> upcomingVisits = visits.stream()
                .filter(v -> v.getStatus() == VisitStatus.SCHEDULED && !v.getScheduledAt().isBefore(cutoff))
                .limit(5)
                .map(VisitResponse::from)
                .toList();

        long scheduledVisitsCount = visits.stream()
                .filter(v -> v.getStatus() == VisitStatus.SCHEDULED && !v.getScheduledAt().isBefore(cutoff))
                .count();

        List<TopPropertyItem> topViewed = properties.stream()
                .sorted(Comparator.comparingLong(Property::getViewsCount).reversed()
                        .thenComparing(Property::getCreatedAt, Comparator.reverseOrder()))
                .limit(5)
                .map(p -> {
                    String cover = photoRepository
                            .findFirstByPropertyIdOrderByCoverDescPositionAscCreatedAtAsc(p.getId())
                            .map(PropertyPhoto::getUrl)
                            .orElse(null);
                    return new TopPropertyItem(
                            p.getId(),
                            p.getCode(),
                            p.getTitle(),
                            p.getNeighborhood(),
                            p.getCity(),
                            p.getSalePrice(),
                            p.getRentPrice(),
                            cover,
                            p.getViewsCount()
                    );
                })
                .toList();

        return new DashboardResponse(
                activeProperties,
                properties.size(),
                totalViews,
                newLeads,
                activeLeads,
                scheduledVisitsCount,
                finance.monthReceivedCommission(),
                finance.totalPendingCommission(),
                finance.monthlyGoal(),
                finance.conversionRate(),
                upcomingVisits,
                topViewed
        );
    }
}
