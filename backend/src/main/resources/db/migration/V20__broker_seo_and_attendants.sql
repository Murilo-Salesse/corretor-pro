ALTER TABLE broker
    ADD COLUMN attendants_json TEXT,
    ADD COLUMN seo_title VARCHAR(120),
    ADD COLUMN seo_description VARCHAR(250),
    ADD COLUMN seo_keywords TEXT,
    ADD COLUMN seo_secondary_cities VARCHAR(500),
    ADD COLUMN og_image_url VARCHAR(500),
    ADD COLUMN google_analytics_id VARCHAR(60),
    ADD COLUMN meta_pixel_id VARCHAR(60);
