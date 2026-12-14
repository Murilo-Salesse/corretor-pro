package br.com.corretorpro.dto.response;

import br.com.corretorpro.entity.Broker;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record TeamMemberResponse(
        UUID id,
        String name,
        String email,
        String phone,
        String creci,
        boolean active,
        boolean mustChangePassword,
        BigDecimal defaultCommissionRate,
        long propertiesCount,
        long leadsCount,
        long dealsCount,
        BigDecimal totalCommission,
        OffsetDateTime createdAt
) {
    public static TeamMemberResponse from(
            Broker member,
            long propertiesCount,
            long leadsCount,
            long dealsCount,
            BigDecimal totalCommission
    ) {
        return new TeamMemberResponse(
                member.getId(),
                member.getName(),
                member.getEmail(),
                member.getPhone(),
                member.getCreci(),
                member.isActive(),
                member.isMustChangePassword(),
                member.getDefaultCommissionRate(),
                propertiesCount,
                leadsCount,
                dealsCount,
                totalCommission,
                member.getCreatedAt()
        );
    }
}
