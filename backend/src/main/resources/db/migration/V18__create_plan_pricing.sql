CREATE TABLE plan_pricing (
    plan_key VARCHAR(20) PRIMARY KEY,
    display_name VARCHAR(60) NOT NULL,
    monthly_price NUMERIC(10, 2) NOT NULL,
    yearly_price NUMERIC(10, 2) NOT NULL,
    custom_quote BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO plan_pricing (plan_key, display_name, monthly_price, yearly_price, custom_quote) VALUES
    ('ESSENTIAL', 'Essencial', 49.00, 39.00, FALSE),
    ('PRO', 'Profissional', 99.00, 79.00, FALSE),
    ('ENTERPRISE', 'Imobiliária', 299.00, 249.00, FALSE);
