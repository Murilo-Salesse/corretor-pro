package br.com.corretorpro.dto.response;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record DashboardResponse(
        long activePropertiesCount,
        long totalPropertiesCount,
        long totalViews,
        long newLeadsCount,
        long activeLeadsCount,
        long scheduledVisitsCount,
        BigDecimal monthReceivedCommission,
        BigDecimal totalPendingCommission,
        BigDecimal monthlyGoal,
        double conversionRate,
        List<VisitResponse> upcomingVisits,
        List<TopPropertyItem> topViewedProperties
) {
    public record TopPropertyItem(
            UUID id,
            String code,
            String title,
            String neighborhood,
            String city,
            BigDecimal salePrice,
            BigDecimal rentPrice,
            String coverPhotoUrl,
            long viewsCount
    ) {
    }
}
