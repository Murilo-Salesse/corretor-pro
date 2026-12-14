package br.com.corretorpro.service;

import br.com.corretorpro.dto.response.ImportSummaryResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyPhoto;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.PropertyPhotoRepository;
import br.com.corretorpro.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;

import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PropertyImportService {

    private static final long ESSENTIAL_PROPERTY_LIMIT = 300;
    private static final int MAX_PHOTOS_PER_PROPERTY = 60;

    private final PropertyRepository propertyRepository;
    private final PropertyPhotoRepository photoRepository;
    private final BrokerRepository brokerRepository;

    @Transactional
    public ImportSummaryResponse importFile(UUID brokerId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Selecione um arquivo XML ou CSV para importar.");
        }

        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new BadRequestException("Corretor não encontrado."));

        String filename = file.getOriginalFilename() != null
                ? file.getOriginalFilename().toLowerCase(Locale.ROOT)
                : "";
        String contentType = file.getContentType() != null
                ? file.getContentType().toLowerCase(Locale.ROOT)
                : "";

        if (filename.endsWith(".xml") || contentType.contains("xml")) {
            return importXml(broker, file);
        }
        if (filename.endsWith(".csv") || contentType.contains("csv") || contentType.contains("text/plain")) {
            return importCsv(broker, file);
        }
        throw new BadRequestException("Formato não suportado. Envie um arquivo .xml ou .csv.");
    }

    private ImportSummaryResponse importXml(Broker broker, MultipartFile file) {
        List<String> errors = new ArrayList<>();
        int imported = 0;
        int updated = 0;
        int skipped = 0;
        int photosImported = 0;

        Document doc;
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
            factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
            factory.setXIncludeAware(false);
            factory.setExpandEntityReferences(false);
            doc = factory.newDocumentBuilder().parse(file.getInputStream());
            doc.getDocumentElement().normalize();
        } catch (Exception e) {
            throw new BadRequestException("Não foi possível ler o arquivo XML: " + e.getMessage());
        }

        NodeList villarealNodes = doc.getElementsByTagName("imovel");
        if (villarealNodes.getLength() > 0) {
            return importVillarealXml(broker, villarealNodes);
        }

        NodeList vrsyncNodes = doc.getElementsByTagName("Listing");
        if (vrsyncNodes.getLength() > 0) {
            return importVrSyncXml(broker, vrsyncNodes);
        }

        NodeList grupoProNodes = doc.getElementsByTagName("Imovel");
        if (grupoProNodes.getLength() > 0) {
            return importGrupoProXml(broker, grupoProNodes);
        }

        throw new BadRequestException(
                "Formato XML não reconhecido. Suportados: Villareal (<imovel>), VRSync/Kenlo (<Listing>) e Grupo Pro (<Imovel>).");
    }

    private ImportSummaryResponse importVillarealXml(Broker broker, NodeList nodes) {
        List<String> errors = new ArrayList<>();
        int imported = 0;
        int updated = 0;
        int skipped = 0;
        int photosImported = 0;

        long currentCount = propertyRepository.countByBrokerId(broker.getId());

        for (int i = 0; i < nodes.getLength(); i++) {
            Node node = nodes.item(i);
            if (node.getNodeType() != Node.ELEMENT_NODE) continue;
            Element el = (Element) node;

            try {
                String code = truncate(textOf(el, "codigo_interno"), 20);
                if (!StringUtils.hasText(code)) {
                    code = "IMP-" + String.format("%04d", i + 1);
                }

                Optional<Property> existingOpt = propertyRepository.findByBrokerIdAndCode(broker.getId(), code);
                if (existingOpt.isEmpty()
                        && broker.getPlan() == BrokerPlan.ESSENTIAL
                        && currentCount >= ESSENTIAL_PROPERTY_LIMIT) {
                    skipped++;
                    errors.add("Imóvel " + code + ": limite de 300 imóveis do plano Essencial atingido.");
                    continue;
                }

                Property property = existingOpt.orElseGet(Property::new);
                boolean isUpdate = existingOpt.isPresent();
                property.setBroker(broker);
                property.setCode(code);

                Element endEl = firstChildElement(el, "endereco");
                Element valEl = firstChildElement(el, "valores");
                Element carEl = firstChildElement(el, "caracteristicas");

                String rawTitle = textOf(el, "titulo");
                String rawType = textOf(el, "tipo_imovel_principal");
                String condoName = endEl != null ? textOf(endEl, "condominio") : null;
                String bairro = endEl != null ? textOf(endEl, "bairro") : null;
                String cidade = endEl != null ? textOf(endEl, "cidade") : null;
                String estado = endEl != null ? textOf(endEl, "estado") : null;

                property.setTitle(truncate(
                        StringUtils.hasText(rawTitle) ? rawTitle : buildFallbackTitle(rawType, bairro, cidade), 150));
                property.setDescription(stripHtml(textOf(el, "descricao")));
                property.setType(mapPropertyType(rawType, condoName));
                property.setStatus(mapStatus(textOf(el, "status")));

                BigDecimal salePrice = parseDecimal(valEl != null ? textOf(valEl, "venda") : null);
                BigDecimal rentPrice = parseDecimal(valEl != null ? textOf(valEl, "aluguel") : null);
                BigDecimal condoFee = parseDecimal(valEl != null ? textOf(valEl, "condominio") : null);
                BigDecimal iptu = parseDecimal(valEl != null ? textOf(valEl, "iptu") : null);

                property.setSalePrice(positiveOrNull(salePrice));
                property.setRentPrice(positiveOrNull(rentPrice));
                property.setCondoFee(positiveOrNull(condoFee));
                property.setPropertyTax(positiveOrNull(iptu));
                property.setPurpose(mapPurpose(textOf(el, "finalidade"), property.getSalePrice(), property.getRentPrice()));

                if (carEl != null) {
                    property.setBedrooms(parseInt(textOf(carEl, "dormitorios")));
                    property.setSuites(parseInt(textOf(carEl, "suites")));
                    property.setBathrooms(parseInt(textOf(carEl, "banheiros")));
                    property.setParkingSpaces(parseInt(textOf(carEl, "vagas_garagem")));
                    property.setTotalArea(positiveOrNull(parseDecimal(textOf(carEl, "area_total"))));
                    BigDecimal built = positiveOrNull(parseDecimal(textOf(carEl, "area_privativa")));
                    if (built == null) built = positiveOrNull(parseDecimal(textOf(carEl, "area_util")));
                    property.setBuiltArea(built);
                    property.setFurnished(parseBool(textOf(carEl, "mobiliado")));
                }

                if (endEl != null) {
                    property.setZipCode(truncate(cleanZip(textOf(endEl, "cep")), 9));
                    property.setStreet(truncate(textOf(endEl, "logradouro"), 150));
                    property.setNumber(truncate(textOf(endEl, "numero"), 20));
                    property.setComplement(truncate(
                            StringUtils.hasText(textOf(endEl, "complemento"))
                                    ? textOf(endEl, "complemento")
                                    : condoName, 100));
                    property.setNeighborhood(truncate(bairro, 100));
                    property.setCity(truncate(StringUtils.hasText(cidade) ? cidade : "Não informada", 100));
                    property.setState(normalizeState(estado));
                    property.setLatitude(parseCoord(textOf(endEl, "latitude")));
                    property.setLongitude(parseCoord(textOf(endEl, "longitude")));
                } else {
                    if (!StringUtils.hasText(property.getCity())) property.setCity("Não informada");
                    if (!StringUtils.hasText(property.getState())) property.setState("SP");
                }

                Property saved = propertyRepository.saveAndFlush(property);
                if (isUpdate) {
                    updated++;
                } else {
                    imported++;
                    currentCount++;
                }

                // Import photos
                List<String> photoUrls = extractXmlPhotos(el);
                photosImported += savePhotos(saved, photoUrls);
            } catch (Exception ex) {
                skipped++;
                errors.add("Linha " + (i + 1) + ": " + ex.getMessage());
            }
        }

        return new ImportSummaryResponse(imported, updated, skipped, photosImported, errors);
    }

    private ImportSummaryResponse importVrSyncXml(Broker broker, NodeList nodes) {
        List<String> errors = new ArrayList<>();
        int imported = 0;
        int updated = 0;
        int skipped = 0;
        int photosImported = 0;
        long currentCount = propertyRepository.countByBrokerId(broker.getId());

        for (int i = 0; i < nodes.getLength(); i++) {
            Node node = nodes.item(i);
            if (node.getNodeType() != Node.ELEMENT_NODE) continue;
            Element el = (Element) node;

            try {
                String code = truncate(textOf(el, "ListingID"), 20);
                if (!StringUtils.hasText(code)) code = "VRS-" + String.format("%04d", i + 1);

                Optional<Property> existingOpt = propertyRepository.findByBrokerIdAndCode(broker.getId(), code);
                if (existingOpt.isEmpty()
                        && broker.getPlan() == BrokerPlan.ESSENTIAL
                        && currentCount >= ESSENTIAL_PROPERTY_LIMIT) {
                    skipped++;
                    errors.add("Imóvel " + code + ": limite de 300 imóveis do plano Essencial atingido.");
                    continue;
                }

                Property property = existingOpt.orElseGet(Property::new);
                boolean isUpdate = existingOpt.isPresent();
                property.setBroker(broker);
                property.setCode(code);

                Element detailsEl = firstChildElement(el, "Details");
                Element locEl = firstChildElement(el, "Location");

                String rawTitle = textOf(el, "Title");
                String rawType = detailsEl != null ? textOf(detailsEl, "PropertyType") : textOf(el, "ListingType");
                String bairro = locEl != null ? textOf(locEl, "Neighborhood") : null;
                String cidade = locEl != null ? textOf(locEl, "City") : null;
                String estado = locEl != null ? textOf(locEl, "State") : null;

                property.setTitle(truncate(
                        StringUtils.hasText(rawTitle) ? rawTitle : buildFallbackTitle(rawType, bairro, cidade), 150));
                property.setDescription(stripHtml(detailsEl != null ? textOf(detailsEl, "Description") : textOf(el, "Description")));
                property.setType(mapVrSyncType(rawType));
                property.setStatus(PropertyStatus.AVAILABLE);

                BigDecimal salePrice = parseDecimal(detailsEl != null ? textOf(detailsEl, "ListPrice") : textOf(el, "ListPrice"));
                BigDecimal rentPrice = parseDecimal(detailsEl != null ? textOf(detailsEl, "RentalPrice") : textOf(el, "RentalPrice"));
                BigDecimal condoFee = parseDecimal(detailsEl != null ? textOf(detailsEl, "PropertyAdministrationFee") : null);
                BigDecimal iptu = parseDecimal(detailsEl != null ? textOf(detailsEl, "YearlyTax") : null);

                property.setSalePrice(positiveOrNull(salePrice));
                property.setRentPrice(positiveOrNull(rentPrice));
                property.setCondoFee(positiveOrNull(condoFee));
                property.setPropertyTax(positiveOrNull(iptu));
                property.setPurpose(mapVrSyncPurpose(textOf(el, "TransactionType"), property.getSalePrice(), property.getRentPrice()));

                if (detailsEl != null) {
                    property.setBedrooms(parseInt(textOf(detailsEl, "Bedrooms")));
                    property.setSuites(parseInt(textOf(detailsEl, "Suites")));
                    property.setBathrooms(parseInt(textOf(detailsEl, "Bathrooms")));
                    property.setParkingSpaces(parseInt(textOf(detailsEl, "Garage")));
                    BigDecimal living = positiveOrNull(parseDecimal(textOf(detailsEl, "LivingArea")));
                    BigDecimal lot = positiveOrNull(parseDecimal(textOf(detailsEl, "LotArea")));
                    property.setBuiltArea(living);
                    property.setTotalArea(lot != null ? lot : living);
                }

                if (locEl != null) {
                    property.setZipCode(truncate(cleanZip(textOf(locEl, "PostalCode")), 9));
                    property.setStreet(truncate(textOf(locEl, "Address"), 150));
                    property.setNumber(truncate(textOf(locEl, "StreetNumber"), 20));
                    property.setComplement(truncate(textOf(locEl, "Complement"), 100));
                    property.setNeighborhood(truncate(bairro, 100));
                    property.setCity(truncate(StringUtils.hasText(cidade) ? cidade : "Não informada", 100));
                    property.setState(normalizeState(estado));
                    property.setLatitude(parseCoord(textOf(locEl, "Latitude")));
                    property.setLongitude(parseCoord(textOf(locEl, "Longitude")));
                } else {
                    if (!StringUtils.hasText(property.getCity())) property.setCity("Não informada");
                    if (!StringUtils.hasText(property.getState())) property.setState("SP");
                }

                Property saved = propertyRepository.saveAndFlush(property);
                if (isUpdate) updated++;
                else { imported++; currentCount++; }

                List<String> photoUrls = new ArrayList<>();
                NodeList items = el.getElementsByTagName("Item");
                for (int j = 0; j < items.getLength(); j++) {
                    if (items.item(j).getNodeType() != Node.ELEMENT_NODE) continue;
                    Element itemEl = (Element) items.item(j);
                    String medium = itemEl.getAttribute("medium");
                    if (!StringUtils.hasText(medium) || medium.equalsIgnoreCase("image")) {
                        String url = itemEl.getTextContent();
                        if (StringUtils.hasText(url)) photoUrls.add(url.trim());
                    }
                }
                photosImported += savePhotos(saved, photoUrls);
            } catch (Exception ex) {
                skipped++;
                errors.add("Listing " + (i + 1) + ": " + ex.getMessage());
            }
        }
        return new ImportSummaryResponse(imported, updated, skipped, photosImported, errors);
    }

    private ImportSummaryResponse importGrupoProXml(Broker broker, NodeList nodes) {
        List<String> errors = new ArrayList<>();
        int imported = 0;
        int updated = 0;
        int skipped = 0;
        int photosImported = 0;
        long currentCount = propertyRepository.countByBrokerId(broker.getId());

        for (int i = 0; i < nodes.getLength(); i++) {
            Node node = nodes.item(i);
            if (node.getNodeType() != Node.ELEMENT_NODE) continue;
            Element el = (Element) node;

            try {
                String code = truncate(firstNonBlank(el, "CodigoImovel", "Codigo"), 20);
                if (!StringUtils.hasText(code)) code = "GPR-" + String.format("%04d", i + 1);

                Optional<Property> existingOpt = propertyRepository.findByBrokerIdAndCode(broker.getId(), code);
                if (existingOpt.isEmpty()
                        && broker.getPlan() == BrokerPlan.ESSENTIAL
                        && currentCount >= ESSENTIAL_PROPERTY_LIMIT) {
                    skipped++;
                    errors.add("Imóvel " + code + ": limite de 300 imóveis do plano Essencial atingido.");
                    continue;
                }

                Property property = existingOpt.orElseGet(Property::new);
                boolean isUpdate = existingOpt.isPresent();
                property.setBroker(broker);
                property.setCode(code);

                String rawTitle = firstNonBlank(el, "TituloImovel", "Titulo");
                String rawType = firstNonBlank(el, "SubTipoImovel", "TipoImovel");
                String bairro = textOf(el, "Bairro");
                String cidade = textOf(el, "Cidade");
                String estado = firstNonBlank(el, "UF", "Estado");

                property.setTitle(truncate(
                        StringUtils.hasText(rawTitle) ? rawTitle : buildFallbackTitle(rawType, bairro, cidade), 150));
                property.setDescription(stripHtml(firstNonBlank(el, "Observacao", "Descricao")));
                property.setType(mapPropertyType(rawType, textOf(el, "NomeCondominio")));
                property.setStatus(mapStatus(textOf(el, "Status")));

                property.setSalePrice(positiveOrNull(parseDecimal(firstNonBlank(el, "PrecoVenda", "ValorVenda"))));
                property.setRentPrice(positiveOrNull(parseDecimal(firstNonBlank(el, "PrecoLocacao", "ValorLocacao"))));
                property.setCondoFee(positiveOrNull(parseDecimal(firstNonBlank(el, "PrecoCondominio", "ValorCondominio"))));
                property.setPropertyTax(positiveOrNull(parseDecimal(firstNonBlank(el, "PrecoIptuImovel", "ValorIPTU"))));
                property.setPurpose(mapPurpose(textOf(el, "Finalidade"), property.getSalePrice(), property.getRentPrice()));

                property.setBedrooms(parseInt(firstNonBlank(el, "QtdDormitorios", "Dormitorios")));
                property.setSuites(parseInt(firstNonBlank(el, "QtdSuites", "Suites")));
                property.setBathrooms(parseInt(firstNonBlank(el, "QtdBanheiros", "Banheiros")));
                property.setParkingSpaces(parseInt(firstNonBlank(el, "QtdVagas", "Vagas")));
                property.setTotalArea(positiveOrNull(parseDecimal(textOf(el, "AreaTotal"))));
                property.setBuiltArea(positiveOrNull(parseDecimal(firstNonBlank(el, "AreaUtil", "AreaPrivativa"))));

                property.setZipCode(truncate(cleanZip(textOf(el, "CEP")), 9));
                property.setStreet(truncate(firstNonBlank(el, "Endereco", "Logradouro"), 150));
                property.setNumber(truncate(textOf(el, "Numero"), 20));
                property.setComplement(truncate(textOf(el, "Complemento"), 100));
                property.setNeighborhood(truncate(bairro, 100));
                property.setCity(truncate(StringUtils.hasText(cidade) ? cidade : "Não informada", 100));
                property.setState(normalizeState(estado));
                property.setLatitude(parseCoord(textOf(el, "Latitude")));
                property.setLongitude(parseCoord(textOf(el, "Longitude")));

                Property saved = propertyRepository.saveAndFlush(property);
                if (isUpdate) updated++;
                else { imported++; currentCount++; }

                List<String> photoUrls = new ArrayList<>();
                NodeList urlNodes = el.getElementsByTagName("URLArquivo");
                for (int j = 0; j < urlNodes.getLength(); j++) {
                    String url = urlNodes.item(j).getTextContent();
                    if (StringUtils.hasText(url)) photoUrls.add(url.trim());
                }
                if (photoUrls.isEmpty()) {
                    photoUrls.addAll(extractXmlPhotos(el));
                }
                photosImported += savePhotos(saved, photoUrls);
            } catch (Exception ex) {
                skipped++;
                errors.add("Imovel " + (i + 1) + ": " + ex.getMessage());
            }
        }
        return new ImportSummaryResponse(imported, updated, skipped, photosImported, errors);
    }

    private String firstNonBlank(Element el, String... tags) {
        for (String tag : tags) {
            String val = textOf(el, tag);
            if (StringUtils.hasText(val)) return val;
        }
        return null;
    }

    private PropertyType mapVrSyncType(String raw) {
        String norm = normalizeKey(raw);
        if (norm.contains("apartment") || norm.contains("penthouse") || norm.contains("flat") || norm.contains("kitnet")) {
            return PropertyType.APARTMENT;
        }
        if (norm.contains("condo") || norm.contains("condominium")) {
            return PropertyType.CONDO_HOUSE;
        }
        if (norm.contains("land") || norm.contains("lot") || norm.contains("allotment")) {
            return PropertyType.LAND;
        }
        if (norm.contains("commercial") || norm.contains("office") || norm.contains("store") || norm.contains("warehouse")) {
            return PropertyType.COMMERCIAL;
        }
        if (norm.contains("farm") || norm.contains("ranch")) {
            return PropertyType.FARM;
        }
        if (norm.contains("home") || norm.contains("house") || norm.contains("residential")) {
            return PropertyType.HOUSE;
        }
        return mapPropertyType(raw, null);
    }

    private PropertyPurpose mapVrSyncPurpose(String raw, BigDecimal salePrice, BigDecimal rentPrice) {
        if (salePrice != null && rentPrice != null) return PropertyPurpose.SALE_AND_RENT;
        String norm = normalizeKey(raw);
        if (norm.contains("sale/rent") || (norm.contains("sale") && norm.contains("rent"))) {
            return PropertyPurpose.SALE_AND_RENT;
        }
        if (norm.contains("rent") && !norm.contains("sale")) {
            return PropertyPurpose.RENT;
        }
        return mapPurpose(raw, salePrice, rentPrice);
    }

    private ImportSummaryResponse importCsv(Broker broker, MultipartFile file) {
        List<String> errors = new ArrayList<>();
        int imported = 0;
        int updated = 0;
        int skipped = 0;
        int photosImported = 0;

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            String headerLine = reader.readLine();
            if (!StringUtils.hasText(headerLine)) {
                throw new BadRequestException("Arquivo CSV vazio.");
            }
            // Strip UTF-8 BOM if present
            if (headerLine.startsWith("\uFEFF")) {
                headerLine = headerLine.substring(1);
            }

            char delimiter = headerLine.contains(";") ? ';' : ',';
            List<String> headers = parseCsvLine(headerLine, delimiter);
            Map<String, Integer> col = new HashMap<>();
            for (int i = 0; i < headers.size(); i++) {
                col.put(normalizeKey(headers.get(i)), i);
            }

            long currentCount = propertyRepository.countByBrokerId(broker.getId());
            String line;
            int rowNum = 1;

            while ((line = reader.readLine()) != null) {
                rowNum++;
                if (!StringUtils.hasText(line)) continue;

                try {
                    List<String> values = parseCsvLine(line, delimiter);
                    String code = truncate(getCol(values, col, "codigo", "codigo_interno", "code"), 20);
                    if (!StringUtils.hasText(code)) {
                        code = "CSV-" + String.format("%04d", rowNum - 1);
                    }

                    Optional<Property> existingOpt = propertyRepository.findByBrokerIdAndCode(broker.getId(), code);
                    if (existingOpt.isEmpty()
                            && broker.getPlan() == BrokerPlan.ESSENTIAL
                            && currentCount >= ESSENTIAL_PROPERTY_LIMIT) {
                        skipped++;
                        errors.add("Linha " + rowNum + " (" + code + "): limite de 30 imóveis do plano Essencial atingido.");
                        continue;
                    }

                    Property property = existingOpt.orElseGet(Property::new);
                    boolean isUpdate = existingOpt.isPresent();
                    property.setBroker(broker);
                    property.setCode(code);

                    String rawTitle = getCol(values, col, "titulo", "title");
                    String rawType = getCol(values, col, "tipo do imovel", "tipo", "tipo_imovel_principal");
                    String bairro = getCol(values, col, "bairro", "neighborhood");
                    String cidade = getCol(values, col, "cidade", "city");
                    String estado = getCol(values, col, "estado", "uf", "state");

                    property.setTitle(truncate(
                            StringUtils.hasText(rawTitle) ? rawTitle : buildFallbackTitle(rawType, bairro, cidade), 150));
                    String desc = getCol(values, col, "descricao", "description");
                    if (StringUtils.hasText(desc)) {
                        property.setDescription(stripHtml(desc));
                    }
                    property.setType(mapPropertyType(rawType, null));
                    property.setStatus(mapStatus(getCol(values, col, "status")));

                    property.setSalePrice(positiveOrNull(parseDecimal(getCol(values, col, "valor de venda", "venda", "sale_price"))));
                    property.setRentPrice(positiveOrNull(parseDecimal(getCol(values, col, "valor de aluguel", "aluguel", "rent_price"))));
                    property.setCondoFee(positiveOrNull(parseDecimal(getCol(values, col, "valor de condominio", "condominio", "condo_fee"))));
                    property.setPropertyTax(positiveOrNull(parseDecimal(getCol(values, col, "valor do iptu", "iptu", "property_tax"))));
                    property.setPurpose(mapPurpose(getCol(values, col, "finalidade", "purpose"), property.getSalePrice(), property.getRentPrice()));

                    property.setBedrooms(parseInt(getCol(values, col, "dormitorios", "quartos", "bedrooms")));
                    property.setSuites(parseInt(getCol(values, col, "suites")));
                    property.setBathrooms(parseInt(getCol(values, col, "banheiros", "bathrooms")));
                    property.setParkingSpaces(parseInt(getCol(values, col, "vagas", "vagas_garagem", "parking_spaces")));
                    property.setFurnished(parseBool(getCol(values, col, "mobiliado", "furnished")));
                    property.setTotalArea(positiveOrNull(parseDecimal(getCol(values, col, "area total (m2)", "area total", "area_total"))));
                    property.setBuiltArea(positiveOrNull(parseDecimal(getCol(values, col, "area util (m2)", "area util", "area_privativa", "area_util"))));

                    property.setZipCode(truncate(cleanZip(getCol(values, col, "cep", "zip_code")), 9));
                    property.setStreet(truncate(getCol(values, col, "logradouro", "rua", "endereco", "street"), 150));
                    property.setNumber(truncate(getCol(values, col, "numero", "number"), 20));
                    property.setComplement(truncate(getCol(values, col, "complemento", "complement"), 100));
                    property.setNeighborhood(truncate(bairro, 100));
                    property.setCity(truncate(StringUtils.hasText(cidade) ? cidade : "Não informada", 100));
                    property.setState(normalizeState(estado));

                    Property saved = propertyRepository.saveAndFlush(property);
                    if (isUpdate) {
                        updated++;
                    } else {
                        imported++;
                        currentCount++;
                    }

                    String coverUrl = getCol(values, col, "url da foto capa", "foto capa", "foto", "cover_photo_url");
                    if (StringUtils.hasText(coverUrl)) {
                        photosImported += savePhotos(saved, List.of(coverUrl.trim()));
                    }
                } catch (Exception ex) {
                    skipped++;
                    errors.add("Linha " + rowNum + ": " + ex.getMessage());
                }
            }
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new BadRequestException("Não foi possível ler o arquivo CSV: " + e.getMessage());
        }

        return new ImportSummaryResponse(imported, updated, skipped, photosImported, errors);
    }

    private int savePhotos(Property property, List<String> urls) {
        if (urls == null || urls.isEmpty()) return 0;

        List<PropertyPhoto> existing = photoRepository.findAllByPropertyIdOrderByPositionAscCreatedAtAsc(property.getId());
        Set<String> existingUrls = new HashSet<>();
        for (PropertyPhoto p : existing) {
            existingUrls.add(p.getUrl());
        }
        boolean hasCover = existing.stream().anyMatch(PropertyPhoto::isCover);
        int nextPos = existing.size();
        int added = 0;

        for (String rawUrl : urls) {
            if (added >= MAX_PHOTOS_PER_PROPERTY) break;
            if (!StringUtils.hasText(rawUrl)) continue;
            String url = rawUrl.trim();
            if (!url.startsWith("http://") && !url.startsWith("https://")) continue;
            if (url.length() > 500 || existingUrls.contains(url)) continue;

            PropertyPhoto photo = new PropertyPhoto();
            photo.setProperty(property);
            photo.setUrl(url);
            photo.setPosition(nextPos++);
            photo.setCover(!hasCover && added == 0);
            photoRepository.save(photo);
            existingUrls.add(url);
            added++;
        }
        return added;
    }

    private List<String> extractXmlPhotos(Element imovelEl) {
        List<String> urls = new ArrayList<>();
        NodeList fotoNodes = imovelEl.getElementsByTagName("foto");
        for (int i = 0; i < fotoNodes.getLength(); i++) {
            String url = fotoNodes.item(i).getTextContent();
            if (StringUtils.hasText(url)) {
                urls.add(url.trim());
            }
        }
        return urls;
    }

    private Element firstChildElement(Element parent, String tag) {
        NodeList list = parent.getElementsByTagName(tag);
        if (list.getLength() > 0 && list.item(0).getNodeType() == Node.ELEMENT_NODE) {
            return (Element) list.item(0);
        }
        return null;
    }

    private String textOf(Element parent, String tag) {
        if (parent == null) return null;
        NodeList list = parent.getElementsByTagName(tag);
        if (list.getLength() == 0) return null;
        String text = list.item(0).getTextContent();
        return text != null ? text.trim() : null;
    }

    private String stripHtml(String raw) {
        if (!StringUtils.hasText(raw)) return null;
        String cleaned = raw
                .replaceAll("(?i)<br\\s*/?>", "\n")
                .replaceAll("(?i)</p>", "\n")
                .replaceAll("<[^>]+>", " ")
                .replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&quot;", "\"")
                .replaceAll("[ \\t]+", " ")
                .replaceAll("\\n{3,}", "\n\n")
                .trim();
        return cleaned.isEmpty() ? null : cleaned;
    }

    private PropertyType mapPropertyType(String raw, String condoName) {
        String norm = normalizeKey(raw);
        if (norm.contains("apartamento") || norm.contains("cobertura") || norm.contains("kitnet") || norm.contains("flat")) {
            return PropertyType.APARTMENT;
        }
        if (norm.contains("terreno") || norm.contains("lote")) {
            return PropertyType.LAND;
        }
        if (norm.contains("comercial") || norm.contains("salao") || norm.contains("sala")
                || norm.contains("barracao") || norm.contains("galpao") || norm.contains("loja")) {
            return PropertyType.COMMERCIAL;
        }
        if (norm.contains("chacara") || norm.contains("sitio") || norm.contains("fazenda") || norm.contains("rancho")) {
            return PropertyType.FARM;
        }
        if (norm.contains("casa") || norm.contains("sobrado") || norm.contains("residencia")) {
            return StringUtils.hasText(condoName) ? PropertyType.CONDO_HOUSE : PropertyType.HOUSE;
        }
        return PropertyType.OTHER;
    }

    private PropertyPurpose mapPurpose(String raw, BigDecimal salePrice, BigDecimal rentPrice) {
        if (salePrice != null && rentPrice != null) return PropertyPurpose.SALE_AND_RENT;
        String norm = normalizeKey(raw);
        if (norm.contains("venda") && (norm.contains("locacao") || norm.contains("aluguel"))) {
            return PropertyPurpose.SALE_AND_RENT;
        }
        if (norm.contains("locacao") || norm.contains("aluguel") || (rentPrice != null && salePrice == null)) {
            return PropertyPurpose.RENT;
        }
        return PropertyPurpose.SALE;
    }

    private PropertyStatus mapStatus(String raw) {
        String norm = normalizeKey(raw);
        if (norm.contains("vendido")) return PropertyStatus.SOLD;
        if (norm.contains("alugado") || norm.contains("locado")) return PropertyStatus.RENTED;
        if (norm.contains("reservado")) return PropertyStatus.RESERVED;
        if (norm.contains("inativo") || norm.contains("pausado") || norm.contains("rascunho")) return PropertyStatus.INACTIVE;
        return PropertyStatus.AVAILABLE;
    }

    private String buildFallbackTitle(String type, String neighborhood, String city) {
        StringBuilder sb = new StringBuilder(StringUtils.hasText(type) ? type : "Imóvel");
        if (StringUtils.hasText(neighborhood)) sb.append(" - ").append(neighborhood);
        if (StringUtils.hasText(city)) sb.append(" (").append(city).append(")");
        return sb.toString();
    }

    private BigDecimal parseDecimal(String raw) {
        if (!StringUtils.hasText(raw)) return null;
        String cleaned = raw.trim()
                .replace("R$", "")
                .replace("m²", "")
                .replace("m2", "")
                .replace(" ", "");
        if (cleaned.isEmpty()) return null;
        // Handle Brazilian format "250.000,00" vs US format "250000.00"
        if (cleaned.contains(",") && cleaned.contains(".")) {
            if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
                cleaned = cleaned.replace(".", "").replace(",", ".");
            } else {
                cleaned = cleaned.replace(",", "");
            }
        } else if (cleaned.contains(",")) {
            cleaned = cleaned.replace(",", ".");
        }
        try {
            return new BigDecimal(cleaned);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private BigDecimal positiveOrNull(BigDecimal value) {
        return value != null && value.compareTo(BigDecimal.ZERO) > 0 ? value : null;
    }

    private BigDecimal parseCoord(String raw) {
        BigDecimal v = parseDecimal(raw);
        if (v == null || v.compareTo(BigDecimal.ZERO) == 0) return null;
        if (v.abs().compareTo(new BigDecimal("180")) > 0) return null;
        return v;
    }

    private Integer parseInt(String raw) {
        if (!StringUtils.hasText(raw)) return null;
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.isEmpty()) return null;
        try {
            return Integer.parseInt(digits);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private boolean parseBool(String raw) {
        String norm = normalizeKey(raw);
        return norm.equals("sim") || norm.equals("true") || norm.equals("1") || norm.equals("s");
    }

    private String cleanZip(String raw) {
        if (!StringUtils.hasText(raw)) return null;
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.length() == 8) {
            return digits.substring(0, 5) + "-" + digits.substring(5);
        }
        return raw.trim();
    }

    private String normalizeState(String raw) {
        if (!StringUtils.hasText(raw)) return "SP";
        String cleaned = raw.trim().toUpperCase(Locale.ROOT);
        return cleaned.length() >= 2 ? cleaned.substring(0, 2) : "SP";
    }

    private String truncate(String raw, int max) {
        if (!StringUtils.hasText(raw)) return null;
        String trimmed = raw.trim();
        return trimmed.length() > max ? trimmed.substring(0, max) : trimmed;
    }

    private String normalizeKey(String raw) {
        if (raw == null) return "";
        String nfd = Normalizer.normalize(raw.trim().toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        return nfd.replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace("²", "2")
                .trim();
    }

    private String getCol(List<String> values, Map<String, Integer> col, String... aliases) {
        for (String alias : aliases) {
            Integer idx = col.get(normalizeKey(alias));
            if (idx != null && idx < values.size()) {
                String v = values.get(idx);
                if (StringUtils.hasText(v)) return v.trim();
            }
        }
        return null;
    }

    private List<String> parseCsvLine(String line, char delimiter) {
        List<String> result = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                if (inQuotes && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    current.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (c == delimiter && !inQuotes) {
                result.add(current.toString());
                current.setLength(0);
            } else {
                current.append(c);
            }
        }
        result.add(current.toString());
        return result;
    }
}
