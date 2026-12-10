package br.com.corretorpro.controller;

import br.com.corretorpro.dto.response.PublicPortalResponse;
import br.com.corretorpro.dto.response.PublicPropertyResponse;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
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

    @GetMapping("/properties/{id}")
    public PublicPropertyResponse getById(@PathVariable UUID id) {
        return propertyService.getPublicById(id);
    }

    @GetMapping("/brokers/{brokerId}/properties")
    public PublicPortalResponse getBrokerPortal(
            @PathVariable UUID brokerId,
            @RequestParam(required = false) PropertyType type,
            @RequestParam(required = false) PropertyPurpose purpose,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 24, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return propertyService.getPublicPortal(brokerId, type, purpose, search, pageable);
    }
}
