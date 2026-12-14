ALTER TABLE broker
    ADD COLUMN agency_id UUID REFERENCES broker(id) ON DELETE SET NULL;

CREATE INDEX idx_broker_agency_id ON broker(agency_id);

ALTER TABLE property
    ADD COLUMN assigned_broker_id UUID REFERENCES broker(id) ON DELETE SET NULL;

ALTER TABLE lead
    ADD COLUMN assigned_broker_id UUID REFERENCES broker(id) ON DELETE SET NULL;
