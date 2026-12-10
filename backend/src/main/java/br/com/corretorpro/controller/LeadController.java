package br.com.corretorpro.controller;

import br.com.corretorpro.dto.request.LeadRequest;
import br.com.corretorpro.dto.request.UpdateLeadStageRequest;
import br.com.corretorpro.dto.response.LeadResponse;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.LeadService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/leads")
@RequiredArgsConstructor
public class LeadController {

    private final LeadService leadService;
    private final CurrentBroker currentBroker;

    @GetMapping
    public List<LeadResponse> list() {
        return leadService.listByBroker(currentBroker.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LeadResponse create(@Valid @RequestBody LeadRequest request) {
        return leadService.create(currentBroker.id(), request);
    }

    @PutMapping("/{id}")
    public LeadResponse update(@PathVariable UUID id, @Valid @RequestBody LeadRequest request) {
        return leadService.update(currentBroker.id(), id, request);
    }

    @PatchMapping("/{id}/stage")
    public LeadResponse updateStage(@PathVariable UUID id,
                                    @Valid @RequestBody UpdateLeadStageRequest request) {
        return leadService.updateStage(currentBroker.id(), id, request.stage());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        leadService.delete(currentBroker.id(), id);
    }
}
