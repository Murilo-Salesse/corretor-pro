package br.com.corretorpro.controller;

import br.com.corretorpro.dto.response.PublicPropertyResponse;
import br.com.corretorpro.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Public endpoints for shareable property links (no authentication required).
 */
@RestController
@RequestMapping("/api/public/properties")
@RequiredArgsConstructor
public class PublicPropertyController {

    private final PropertyService propertyService;

    @GetMapping("/{id}")
    public PublicPropertyResponse getById(@PathVariable UUID id) {
        return propertyService.getPublicById(id);
    }
}
