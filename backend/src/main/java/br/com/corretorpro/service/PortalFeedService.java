package br.com.corretorpro.service;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyPhoto;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.PropertyPhotoRepository;
import br.com.corretorpro.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

/**
 * Generates a VRSync-compatible XML feed (Grupo ZAP, VivaReal, OLX, Imovelweb, Chaves na Mão).
 */
@Service
@RequiredArgsConstructor
public class PortalFeedService {

    private final BrokerRepository brokerRepository;
    private final PropertyRepository propertyRepository;
    private final PropertyPhotoRepository photoRepository;
    private final TeamService teamService;

    @Transactional(readOnly = true)
    public String generateVrSyncXml(String brokerKey) {
        Broker broker = resolveActiveBroker(brokerKey);
        List<UUID> visibleIds = teamService.visibleBrokerIds(broker.getId());
        List<Property> properties = propertyRepository.findAllByBrokerIdIn(visibleIds).stream()
                .filter(p -> p.getStatus() == PropertyStatus.AVAILABLE)
                .toList();

        StringBuilder xml = new StringBuilder(4096);
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<ListingDataFeed xmlns=\"http://www.vivareal.com/schemas/1.0/VRSync\" ")
           .append("xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\">\n");

        xml.append("  <Header>\n");
        xml.append("    <Provider>Kaza CRM</Provider>\n");
        xml.append("    <Email>").append(esc(broker.getEmail())).append("</Email>\n");
        xml.append("    <ContactName>").append(esc(broker.getName())).append("</ContactName>\n");
        xml.append("    <PublishDate>").append(OffsetDateTime.now().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME)).append("</PublishDate>\n");
        if (StringUtils.hasText(broker.getPhone())) {
            xml.append("    <Telephone>").append(esc(broker.getPhone())).append("</Telephone>\n");
        }
        xml.append("  </Header>\n");

        xml.append("  <Listings>\n");
        for (Property p : properties) {
            List<PropertyPhoto> photos = photoRepository.findAllByPropertyIdOrderByPositionAscCreatedAtAsc(p.getId());
            xml.append("    <Listing>\n");
            xml.append("      <ListingID>").append(esc(p.getCode())).append("</ListingID>\n");
            xml.append("      <Title><![CDATA[").append(safeCdata(p.getTitle())).append("]]></Title>\n");
            xml.append("      <TransactionType>").append(mapTransactionType(p.getPurpose())).append("</TransactionType>\n");
            xml.append("      <Featured>false</Featured>\n");

            if (!photos.isEmpty()) {
                xml.append("      <Media>\n");
                for (int i = 0; i < photos.size(); i++) {
                    PropertyPhoto photo = photos.get(i);
                    boolean primary = photo.isCover() || i == 0;
                    xml.append("        <Item medium=\"image\"");
                    if (primary) xml.append(" primary=\"true\"");
                    xml.append(">").append(esc(photo.getUrl())).append("</Item>\n");
                }
                xml.append("      </Media>\n");
            }

            xml.append("      <Details>\n");
            xml.append("        <PropertyType>").append(mapVrSyncType(p.getType())).append("</PropertyType>\n");
            xml.append("        <Description><![CDATA[").append(safeCdata(p.getDescription() != null ? p.getDescription() : p.getTitle())).append("]]></Description>\n");
            if (p.getSalePrice() != null) {
                xml.append("        <ListPrice currency=\"BRL\">").append(p.getSalePrice().longValue()).append("</ListPrice>\n");
            }
            if (p.getRentPrice() != null) {
                xml.append("        <RentalPrice currency=\"BRL\" period=\"Monthly\">").append(p.getRentPrice().longValue()).append("</RentalPrice>\n");
            }
            if (p.getCondoFee() != null) {
                xml.append("        <PropertyAdministrationFee currency=\"BRL\">").append(p.getCondoFee().longValue()).append("</PropertyAdministrationFee>\n");
            }
            if (p.getPropertyTax() != null) {
                xml.append("        <YearlyTax currency=\"BRL\">").append(p.getPropertyTax().longValue()).append("</YearlyTax>\n");
            }
            if (p.getBuiltArea() != null) {
                xml.append("        <LivingArea unit=\"square metres\">").append(p.getBuiltArea().intValue()).append("</LivingArea>\n");
            } else if (p.getTotalArea() != null) {
                xml.append("        <LivingArea unit=\"square metres\">").append(p.getTotalArea().intValue()).append("</LivingArea>\n");
            }
            if (p.getTotalArea() != null) {
                xml.append("        <LotArea unit=\"square metres\">").append(p.getTotalArea().intValue()).append("</LotArea>\n");
            }
            if (p.getBedrooms() != null) {
                xml.append("        <Bedrooms>").append(p.getBedrooms()).append("</Bedrooms>\n");
            }
            if (p.getSuites() != null) {
                xml.append("        <Suites>").append(p.getSuites()).append("</Suites>\n");
            }
            if (p.getBathrooms() != null) {
                xml.append("        <Bathrooms>").append(p.getBathrooms()).append("</Bathrooms>\n");
            }
            if (p.getParkingSpaces() != null) {
                xml.append("        <Garage type=\"Parking Space\">").append(p.getParkingSpaces()).append("</Garage>\n");
            }
            xml.append("      </Details>\n");

            xml.append("      <Location displayAddress=\"Neighborhood\">\n");
            xml.append("        <Country abbreviation=\"BR\">Brasil</Country>\n");
            xml.append("        <State abbreviation=\"").append(esc(p.getState())).append("\">").append(esc(p.getState())).append("</State>\n");
            xml.append("        <City>").append(esc(p.getCity())).append("</City>\n");
            if (StringUtils.hasText(p.getNeighborhood())) {
                xml.append("        <Neighborhood>").append(esc(p.getNeighborhood())).append("</Neighborhood>\n");
            }
            if (StringUtils.hasText(p.getStreet())) {
                xml.append("        <Address>").append(esc(p.getStreet())).append("</Address>\n");
            }
            if (StringUtils.hasText(p.getNumber())) {
                xml.append("        <StreetNumber>").append(esc(p.getNumber())).append("</StreetNumber>\n");
            }
            if (StringUtils.hasText(p.getZipCode())) {
                xml.append("        <PostalCode>").append(esc(p.getZipCode())).append("</PostalCode>\n");
            }
            if (p.getLatitude() != null && p.getLongitude() != null) {
                xml.append("        <Latitude>").append(p.getLatitude()).append("</Latitude>\n");
                xml.append("        <Longitude>").append(p.getLongitude()).append("</Longitude>\n");
            }
            xml.append("      </Location>\n");

            xml.append("      <ContactInfo>\n");
            xml.append("        <Name>").append(esc(broker.getName())).append("</Name>\n");
            xml.append("        <Email>").append(esc(broker.getEmail())).append("</Email>\n");
            if (StringUtils.hasText(broker.getPhone())) {
                xml.append("        <Telephone>").append(esc(broker.getPhone())).append("</Telephone>\n");
            }
            xml.append("      </ContactInfo>\n");
            xml.append("    </Listing>\n");
        }
        xml.append("  </Listings>\n");
        xml.append("</ListingDataFeed>\n");

        return xml.toString();
    }

    private Broker resolveActiveBroker(String brokerKey) {
        Broker found;
        try {
            UUID id = UUID.fromString(brokerKey);
            found = brokerRepository.findById(id)
                    .filter(Broker::isActive)
                    .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        } catch (IllegalArgumentException ignored) {
            found = brokerRepository.findBySlug(brokerKey)
                    .filter(Broker::isActive)
                    .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        }
        if (found.getAgencyId() != null) {
            return brokerRepository.findById(found.getAgencyId())
                    .filter(Broker::isActive)
                    .orElse(found);
        }
        return found;
    }

    private String mapTransactionType(PropertyPurpose purpose) {
        if (purpose == PropertyPurpose.RENT) return "For Rent";
        if (purpose == PropertyPurpose.SALE_AND_RENT) return "Sale/Rent";
        return "For Sale";
    }

    private String mapVrSyncType(PropertyType type) {
        if (type == null) return "Residential / Home";
        return switch (type) {
            case HOUSE -> "Residential / Home";
            case CONDO_HOUSE -> "Residential / Condo";
            case APARTMENT -> "Residential / Apartment";
            case LAND -> "Residential / Land Lot";
            case COMMERCIAL -> "Commercial / Building";
            case FARM -> "Residential / Farm Ranch";
            case OTHER -> "Residential / Home";
        };
    }

    private String esc(String raw) {
        if (raw == null) return "";
        return raw.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }

    private String safeCdata(String raw) {
        if (raw == null) return "";
        return raw.replace("]]>", "]]]]><![CDATA[>");
    }
}
