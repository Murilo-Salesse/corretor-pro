package br.com.corretorpro.entity;

import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.BrokerRole;
import br.com.corretorpro.entity.enums.SubscriptionStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "broker")
public class Broker extends BaseEntity {

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Column(length = 20)
    private String phone;

    /** Brazilian broker registration number (CRECI). */
    @Column(length = 20)
    private String creci;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BrokerRole role = BrokerRole.BROKER;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BrokerPlan plan = BrokerPlan.PRO;

    @Column(nullable = false)
    private boolean active = true;

    /** True when the password was set by an admin and must be changed on next login. */
    @Column(name = "must_change_password", nullable = false)
    private boolean mustChangePassword;

    // ---- white-label portal branding ----
    @Column(length = 80)
    private String slug;

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(name = "banner_url", length = 500)
    private String bannerUrl;

    @Column(name = "primary_color", length = 7)
    private String primaryColor = "#CFA041";

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(length = 100)
    private String instagram;

    @Column(length = 255)
    private String facebook;

    @Column(length = 255)
    private String youtube;

    @Column(length = 255)
    private String linkedin;

    @Column(length = 255)
    private String tiktok;

    @Column(length = 255)
    private String website;

    @Column(length = 100)
    private String city;

    @Column(length = 2)
    private String state;

    @Column(name = "business_hours", length = 200)
    private String businessHours;

    @Column(name = "about_photo_url", length = 500)
    private String aboutPhotoUrl;

    @Column(name = "started_year")
    private Integer startedYear;

    @Column(name = "custom_domain", length = 255)
    private String customDomain;

    @Column(name = "custom_domain_verified", nullable = false)
    private boolean customDomainVerified;

    @Column(name = "monthly_commission_goal", precision = 14, scale = 2)
    private java.math.BigDecimal monthlyCommissionGoal;

    /** When non-null, this broker is a team member belonging to the agency owner with this ID. */
    @Column(name = "agency_id")
    private java.util.UUID agencyId;

    /** Commission rate (%) defined by the agency owner for this team member. */
    @Column(name = "default_commission_rate", precision = 5, scale = 2)
    private java.math.BigDecimal defaultCommissionRate;

    // ---- Asaas billing & subscription ----
    @Column(name = "cpf_cnpj", length = 20)
    private String cpfCnpj;

    @Column(name = "asaas_customer_id", length = 60)
    private String asaasCustomerId;

    @Column(name = "asaas_subscription_id", length = 60)
    private String asaasSubscriptionId;

    @Enumerated(EnumType.STRING)
    @Column(name = "subscription_status", nullable = false, length = 20)
    private SubscriptionStatus subscriptionStatus = SubscriptionStatus.TRIAL;

    @Column(name = "next_due_date")
    private java.time.LocalDate nextDueDate;

    @Column(name = "overdue_since")
    private java.time.LocalDate overdueSince;

    @Column(name = "payment_link", length = 500)
    private String paymentLink;

    // ---- WhatsApp widget attendants & SEO / Marketing ----
    @Column(name = "attendants_json", columnDefinition = "TEXT")
    private String attendantsJson;

    @Column(name = "seo_title", length = 120)
    private String seoTitle;

    @Column(name = "seo_description", length = 250)
    private String seoDescription;

    @Column(name = "seo_keywords", columnDefinition = "TEXT")
    private String seoKeywords;

    @Column(name = "seo_secondary_cities", length = 500)
    private String seoSecondaryCities;

    @Column(name = "og_image_url", length = 500)
    private String ogImageUrl;

    @Column(name = "google_analytics_id", length = 60)
    private String googleAnalyticsId;

    @Column(name = "meta_pixel_id", length = 60)
    private String metaPixelId;
}
