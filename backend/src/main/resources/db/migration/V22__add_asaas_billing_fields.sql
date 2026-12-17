ALTER TABLE broker
    ADD COLUMN cpf_cnpj VARCHAR(20),
    ADD COLUMN asaas_customer_id VARCHAR(60),
    ADD COLUMN asaas_subscription_id VARCHAR(60),
    ADD COLUMN subscription_status VARCHAR(20) NOT NULL DEFAULT 'TRIAL',
    ADD COLUMN next_due_date DATE,
    ADD COLUMN overdue_since DATE,
    ADD COLUMN payment_link VARCHAR(500);
