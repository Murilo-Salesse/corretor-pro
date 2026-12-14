package br.com.corretorpro.controller;

import br.com.corretorpro.dto.request.GenerateDescriptionRequest;
import br.com.corretorpro.dto.request.PropertyPhotoRequest;
import br.com.corretorpro.dto.request.PropertyRequest;
import br.com.corretorpro.dto.request.UpdatePropertyStatusRequest;
import br.com.corretorpro.dto.response.ImportSummaryResponse;
import br.com.corretorpro.dto.response.PageResponse;
import br.com.corretorpro.dto.response.PropertyPhotoResponse;
import br.com.corretorpro.dto.response.PropertyResponse;
import br.com.corretorpro.dto.response.PropertySummaryResponse;
import br.com.corretorpro.entity.enums.PropertyPurpose;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.entity.enums.PropertyType;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.AiDescriptionService;
import br.com.corretorpro.service.PropertyImportService;
import br.com.corretorpro.service.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyService propertyService;
    private final PropertyImportService propertyImportService;
    private final AiDescriptionService aiDescriptionService;
    private final CurrentBroker currentBroker;

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ImportSummaryResponse importProperties(@RequestParam("file") MultipartFile file) {
        return propertyImportService.importFile(currentBroker.id(), file);
    }

    @PostMapping("/generate-description")
    public Map<String, String> generateDescription(@RequestBody GenerateDescriptionRequest request) {
        return Map.of("description", aiDescriptionService.generate(request));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PropertyResponse create(@Valid @RequestBody PropertyRequest request) {
        return propertyService.create(currentBroker.id(), request);
    }

    @GetMapping
    public PageResponse<PropertySummaryResponse> list(
            @RequestParam(required = false) PropertyStatus status,
            @RequestParam(required = false) PropertyType type,
            @RequestParam(required = false) PropertyPurpose purpose,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String neighborhood,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return propertyService.list(currentBroker.id(), status, type, purpose, city, neighborhood, search, pageable);
    }

    @GetMapping("/{id}")
    public PropertyResponse getById(@PathVariable UUID id) {
        return propertyService.getById(currentBroker.id(), id);
    }

    @PutMapping("/{id}")
    public PropertyResponse update(@PathVariable UUID id, @Valid @RequestBody PropertyRequest request) {
        return propertyService.update(currentBroker.id(), id, request);
    }

    @PatchMapping("/{id}/status")
    public PropertyResponse updateStatus(@PathVariable UUID id,
                                         @Valid @RequestBody UpdatePropertyStatusRequest request) {
        return propertyService.updateStatus(currentBroker.id(), id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        propertyService.delete(currentBroker.id(), id);
    }

    // ---- Photos ----

    @PostMapping("/{id}/photos")
    @ResponseStatus(HttpStatus.CREATED)
    public PropertyPhotoResponse addPhoto(@PathVariable UUID id,
                                          @Valid @RequestBody PropertyPhotoRequest request) {
        return propertyService.addPhoto(currentBroker.id(), id, request);
    }

    @PatchMapping("/{id}/photos/{photoId}/cover")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void setCoverPhoto(@PathVariable UUID id, @PathVariable UUID photoId) {
        propertyService.setCoverPhoto(currentBroker.id(), id, photoId);
    }

    @DeleteMapping("/{id}/photos/{photoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removePhoto(@PathVariable UUID id, @PathVariable UUID photoId) {
        propertyService.removePhoto(currentBroker.id(), id, photoId);
    }
}
