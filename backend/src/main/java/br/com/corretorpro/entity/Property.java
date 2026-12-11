package br.com.corretorpro.entity;

import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "property")
public class Property extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "broker_id", nullable = false)
    private Broker broker;

    /** Human-friendly reference code, unique per broker (e.g. "AP-0001"). */
    @Column(nullable = false, length = 20)
    private String code;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PropertyType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PropertyPurpose purpose;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PropertyStatus status = PropertyStatus.AVAILABLE;

    // ---- prices ----
    @Column(name = "sale_price", precision = 14, scale = 2)
    private BigDecimal salePrice;

    @Column(name = "rent_price", precision = 14, scale = 2)
    private BigDecimal rentPrice;

    @Column(name = "condo_fee", precision = 14, scale = 2)
    private BigDecimal condoFee;

    /** Yearly property tax (IPTU). */
    @Column(name = "property_tax", precision = 14, scale = 2)
    private BigDecimal propertyTax;

    // ---- features ----
    private Integer bedrooms;

    private Integer suites;

    private Integer bathrooms;

    @Column(name = "parking_spaces")
    private Integer parkingSpaces;

    @Column(name = "total_area", precision = 10, scale = 2)
    private BigDecimal totalArea;

    @Column(name = "built_area", precision = 10, scale = 2)
    private BigDecimal builtArea;

    @Column(nullable = false)
    private boolean furnished;

    @Column(name = "accepts_pets", nullable = false)
    private boolean acceptsPets;

    @Column(columnDefinition = "TEXT")
    private String amenities;

    @Column(name = "nearby_places", columnDefinition = "TEXT")
    private String nearbyPlaces;

    @Column(name = "nearby_places_json", columnDefinition = "TEXT")
    private String nearbyPlacesJson;

    @Column(name = "views_count", nullable = false)
    private long viewsCount = 0L;

    // ---- address ----
    @Column(name = "zip_code", length = 9)
    private String zipCode;

    @Column(length = 150)
    private String street;

    @Column(length = 20)
    private String number;

    @Column(length = 100)
    private String complement;

    @Column(length = 100)
    private String neighborhood;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false, length = 2)
    private String state;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;
}
