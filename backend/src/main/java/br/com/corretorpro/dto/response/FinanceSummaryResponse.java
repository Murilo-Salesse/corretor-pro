package br.com.corretorpro.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record FinanceSummaryResponse(
        BigDecimal monthVgv,
        BigDecimal yearVgv,
        BigDecimal monthReceivedCommission,
        BigDecimal totalPendingCommission,
        BigDecimal yearReceivedCommission,
        BigDecimal monthlyGoal,
        double conversionRate,
        int closedDealsCount,
        int totalLeadsCount,
        List<MonthlyCommissionPoint> monthlySeries,
        List<DealResponse> deals
) {
    public record MonthlyCommissionPoint(
            String monthLabel,
            BigDecimal received,
            BigDecimal pending
    ) {
    }
}
