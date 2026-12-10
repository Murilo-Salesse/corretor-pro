-- =====================================================================
-- V8 - Broker subscription plan (ESSENTIAL, PRO, ENTERPRISE)
-- =====================================================================

ALTER TABLE broker
    ADD COLUMN plan VARCHAR(20) NOT NULL DEFAULT 'PRO';

ALTER TABLE broker
    ADD CONSTRAINT ck_broker_plan CHECK (plan IN ('ESSENTIAL', 'PRO', 'ENTERPRISE'));
