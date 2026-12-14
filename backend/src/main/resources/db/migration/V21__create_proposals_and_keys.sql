CREATE TABLE property_proposal (
    id UUID PRIMARY KEY,
    broker_id UUID NOT NULL REFERENCES broker(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES property(id) ON DELETE CASCADE,
    buyer_name VARCHAR(150) NOT NULL,
    buyer_phone VARCHAR(30),
    proposed_value NUMERIC(14, 2) NOT NULL,
    payment_method VARCHAR(60),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    valid_until DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_property_proposal_broker ON property_proposal(broker_id, created_at DESC);

CREATE TABLE property_key (
    id UUID PRIMARY KEY,
    broker_id UUID NOT NULL REFERENCES broker(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES property(id) ON DELETE CASCADE,
    code VARCHAR(40) NOT NULL,
    location VARCHAR(120),
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    holder_name VARCHAR(150),
    holder_phone VARCHAR(30),
    checked_out_at TIMESTAMP WITH TIME ZONE,
    expected_return_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_property_key_broker ON property_key(broker_id, created_at DESC);
