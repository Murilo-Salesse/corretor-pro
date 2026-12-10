package br.com.corretorpro.entity.enums;

public enum BrokerPlan {
    ESSENTIAL,
    PRO,
    ENTERPRISE;

    public boolean supportsWhiteLabel() {
        return this == PRO || this == ENTERPRISE;
    }
}
