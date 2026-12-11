package br.com.corretorpro.service;

import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyPhoto;
import br.com.corretorpro.entity.Visit;
import br.com.corretorpro.entity.enums.LeadStage;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.entity.enums.VisitStatus;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyPhotoRepository;
import br.com.corretorpro.repository.PropertyRepository;
import br.com.corretorpro.repository.VisitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MetricsService {

    private final PropertyRepository propertyRepository;
    private final PropertyPhotoRepository photoRepository;
    private final LeadRepository leadRepository;
    private final VisitRepository visitRepository;

    public record FunnelStageCount(LeadStage stage, String label, long count) {}

    public record ReminderItem(String type, String title, String detail, String route) {}

    public record PropertyMetricItem(
            UUID id,
            String code,
            String title,
            PropertyType type,
            PropertyPurpose purpose,
            PropertyStatus status,
            BigDecimal salePrice,
            BigDecimal rentPrice,
            String neighborhood,
            String city,
            String state,
            BigDecimal latitude,
            BigDecimal longitude,
            String coverPhotoUrl,
            long viewsCount,
            long leadsCount
    ) {}

    public record BrokerMetricsResponse(
            long totalProperties,
            long availableProperties,
            long reservedProperties,
            long closedProperties,
            long totalViews,
            long totalLeads,
            long wonLeads,
            long totalVisits,
            long completedVisits,
            List<ReminderItem> reminders,
            List<FunnelStageCount> funnel,
            List<PropertyMetricItem> properties
    ) {}

    @Transactional(readOnly = true)
    public BrokerMetricsResponse getBrokerMetrics(UUID brokerId) {
        List<Property> properties = propertyRepository.findAllByBrokerId(brokerId, Pageable.unpaged()).getContent();
        List<Lead> leads = leadRepository.findAllByBrokerIdOrderByCreatedAtDesc(brokerId);
        List<Visit> visits = visitRepository.findAllByBrokerIdOrderByScheduledAtAsc(brokerId);

        long available = properties.stream().filter(p -> p.getStatus() == PropertyStatus.AVAILABLE).count();
        long reserved = properties.stream().filter(p -> p.getStatus() == PropertyStatus.RESERVED).count();
        long closed = properties.stream()
                .filter(p -> p.getStatus() == PropertyStatus.SOLD || p.getStatus() == PropertyStatus.RENTED)
                .count();
        long totalViews = properties.stream().mapToLong(Property::getViewsCount).sum();

        Map<LeadStage, Long> stageCounts = new EnumMap<>(LeadStage.class);
        for (LeadStage stage : LeadStage.values()) {
            stageCounts.put(stage, 0L);
        }
        Map<UUID, Long> leadsByProperty = new HashMap<>();
        for (Lead lead : leads) {
            if (lead.getStage() != null) {
                stageCounts.merge(lead.getStage(), 1L, Long::sum);
            }
            if (lead.getProperty() != null) {
                leadsByProperty.merge(lead.getProperty().getId(), 1L, Long::sum);
            }
        }

        long wonLeads = stageCounts.getOrDefault(LeadStage.CLOSED_WON, 0L);
        long completedVisits = visits.stream().filter(v -> v.getStatus() == VisitStatus.COMPLETED).count();

        ZoneId spZone = ZoneId.of("America/Sao_Paulo");
        LocalDate today = LocalDate.now(spZone);
        OffsetDateTime staleCutoff = OffsetDateTime.now().minusHours(24);

        List<ReminderItem> reminders = new ArrayList<>();
        long todayVisits = visits.stream()
                .filter(v -> v.getStatus() == VisitStatus.SCHEDULED && v.getScheduledAt() != null)
                .filter(v -> v.getScheduledAt().atZoneSameInstant(spZone).toLocalDate().equals(today))
                .count();
        if (todayVisits > 0) {
            reminders.add(new ReminderItem(
                    "VISIT_TODAY",
                    todayVisits == 1 ? "Você tem 1 visita agendada para hoje" : "Você tem " + todayVisits + " visitas agendadas para hoje",
                    "Confira os horários e endereços antes de sair.",
                    "/visits"
            ));
        }

        long staleLeads = leads.stream()
                .filter(l -> l.getStage() == LeadStage.NEW && l.getCreatedAt() != null && l.getCreatedAt().isBefore(staleCutoff))
                .count();
        if (staleLeads > 0) {
            reminders.add(new ReminderItem(
                    "STALE_LEADS",
                    staleLeads == 1 ? "1 lead novo está há mais de 24h sem resposta" : staleLeads + " leads novos estão há mais de 24h sem resposta",
                    "Responder rápido aumenta em até 4x a chance de fechar negócio.",
                    "/leads"
            ));
        }

        List<FunnelStageCount> funnel = List.of(
                new FunnelStageCount(LeadStage.NEW, "Novos", stageCounts.getOrDefault(LeadStage.NEW, 0L)),
                new FunnelStageCount(LeadStage.CONTACTED, "Em Contato", stageCounts.getOrDefault(LeadStage.CONTACTED, 0L)),
                new FunnelStageCount(LeadStage.VISIT, "Visita", stageCounts.getOrDefault(LeadStage.VISIT, 0L)),
                new FunnelStageCount(LeadStage.PROPOSAL, "Proposta", stageCounts.getOrDefault(LeadStage.PROPOSAL, 0L)),
                new FunnelStageCount(LeadStage.CLOSED_WON, "Fechados", wonLeads),
                new FunnelStageCount(LeadStage.CLOSED_LOST, "Perdidos", stageCounts.getOrDefault(LeadStage.CLOSED_LOST, 0L))
        );

        List<PropertyMetricItem> propertyMetrics = properties.stream()
                .map(p -> {
                    String cover = photoRepository.findAllByPropertyIdOrderByPositionAscCreatedAtAsc(p.getId())
                            .stream()
                            .sorted(Comparator.comparing(PropertyPhoto::isCover).reversed())
                            .map(PropertyPhoto::getUrl)
                            .findFirst()
                            .orElse(null);

                    return new PropertyMetricItem(
                            p.getId(),
                            p.getCode(),
                            p.getTitle(),
                            p.getType(),
                            p.getPurpose(),
                            p.getStatus(),
                            p.getSalePrice(),
                            p.getRentPrice(),
                            p.getNeighborhood(),
                            p.getCity(),
                            p.getState(),
                            p.getLatitude(),
                            p.getLongitude(),
                            cover,
                            p.getViewsCount(),
                            leadsByProperty.getOrDefault(p.getId(), 0L)
                    );
                })
                .sorted(Comparator.comparingLong(PropertyMetricItem::viewsCount).reversed()
                        .thenComparing(Comparator.comparingLong(PropertyMetricItem::leadsCount).reversed()))
                .toList();

        return new BrokerMetricsResponse(
                properties.size(),
                available,
                reserved,
                closed,
                totalViews,
                leads.size(),
                wonLeads,
                visits.size(),
                completedVisits,
                reminders,
                funnel,
                propertyMetrics
        );
    }
}
