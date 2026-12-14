ALTER TABLE deal
    ADD COLUMN participants_count INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN my_share_percent NUMERIC(5, 2) NOT NULL DEFAULT 100.00;

ALTER TABLE broker
    ADD COLUMN default_commission_rate NUMERIC(5, 2);
