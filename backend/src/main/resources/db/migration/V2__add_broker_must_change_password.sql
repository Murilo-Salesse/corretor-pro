-- =====================================================================
-- V2 - Forces brokers to change the password set by the admin
-- (on account creation and after an admin password reset).
-- =====================================================================

ALTER TABLE broker
    ADD COLUMN must_change_password BOOLEAN NOT NULL DEFAULT FALSE;

-- existing accounts were created with a password chosen by someone else
UPDATE broker SET must_change_password = TRUE;
