package br.com.corretorpro.controller;

import br.com.corretorpro.dto.request.UpdateVisitStatusRequest;
import br.com.corretorpro.dto.request.VisitRequest;
import br.com.corretorpro.dto.response.VisitResponse;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.VisitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/visits")
@RequiredArgsConstructor
public class VisitController {

    private final VisitService visitService;
    private final CurrentBroker currentBroker;

    @GetMapping
    public List<VisitResponse> list() {
        return visitService.listByBroker(currentBroker.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VisitResponse create(@Valid @RequestBody VisitRequest request) {
        return visitService.create(currentBroker.id(), request);
    }

    @PatchMapping("/{id}/status")
    public VisitResponse updateStatus(@PathVariable UUID id,
                                      @Valid @RequestBody UpdateVisitStatusRequest request) {
        return visitService.updateStatus(currentBroker.id(), id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        visitService.delete(currentBroker.id(), id);
    }
}
