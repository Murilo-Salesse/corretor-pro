package br.com.corretorpro.controller;

import br.com.corretorpro.dto.request.PublicLeadRequest;
import br.com.corretorpro.dto.response.LeadResponse;
import br.com.corretorpro.dto.response.PublicPortalResponse;
import br.com.corretorpro.dto.response.PublicPropertyResponse;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.service.LeadService;
import br.com.corretorpro.service.PortalFeedService;
import br.com.corretorpro.service.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Public endpoints for shareable property links and broker portals (no authentication required).
 */
@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicPropertyController {

    private final PropertyService propertyService;
    private final LeadService leadService;
    private final PortalFeedService portalFeedService;

    @GetMapping("/properties/{id}")
    public PublicPropertyResponse getById(@PathVariable UUID id) {
        return propertyService.getPublicById(id);
    }

    @GetMapping("/properties/{id}/nearby")
    public java.util.List<br.com.corretorpro.service.NearbyPoiService.NearbyCategoryGroup> getNearby(@PathVariable UUID id) {
        return propertyService.getPublicNearby(id);
    }

    @PostMapping("/properties/{id}/leads")
    @ResponseStatus(HttpStatus.CREATED)
    public LeadResponse createPublicLead(@PathVariable UUID id,
                                         @Valid @RequestBody PublicLeadRequest request) {
        return leadService.captureFromPublicProperty(id, request);
    }

    @GetMapping("/brokers/{brokerKey}/properties")
    public PublicPortalResponse getBrokerPortal(
            @PathVariable String brokerKey,
            @RequestParam(required = false) PropertyType type,
            @RequestParam(required = false) PropertyPurpose purpose,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 24, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return propertyService.getPublicPortal(brokerKey, type, purpose, search, pageable);
    }

    @PostMapping("/brokers/{brokerKey}/leads")
    @ResponseStatus(HttpStatus.CREATED)
    public LeadResponse createPublicPortalLead(@PathVariable String brokerKey,
                                               @Valid @RequestBody PublicLeadRequest request) {
        return leadService.captureFromPublicPortal(brokerKey, request);
    }

    @GetMapping(value = "/brokers/{brokerKey}/feed.xml", produces = MediaType.APPLICATION_XML_VALUE)
    public String getVrSyncFeed(@PathVariable String brokerKey) {
        return portalFeedService.generateVrSyncXml(brokerKey);
    }
}
