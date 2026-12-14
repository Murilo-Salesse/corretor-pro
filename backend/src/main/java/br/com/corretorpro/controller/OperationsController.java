package br.com.corretorpro.controller;

import br.com.corretorpro.entity.enums.ProposalStatus;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.OperationsService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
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
@RequestMapping("/api")
@RequiredArgsConstructor
public class OperationsController {

    private final OperationsService operationsService;
    private final CurrentBroker currentBroker;

    public record UpdateProposalStatusRequest(
            @NotNull ProposalStatus status,
            java.math.BigDecimal proposedValue,
            String notes
    ) {}

    // ---- Proposals ----
    @GetMapping("/proposals")
    public List<OperationsService.ProposalResponse> listProposals() {
        return operationsService.listProposals(currentBroker.id());
    }

    @PostMapping("/proposals")
    @ResponseStatus(HttpStatus.CREATED)
    public OperationsService.ProposalResponse createProposal(
            @Valid @RequestBody OperationsService.ProposalRequest request) {
        return operationsService.createProposal(currentBroker.id(), request);
    }

    @PatchMapping("/proposals/{id}/status")
    public OperationsService.ProposalResponse updateProposalStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateProposalStatusRequest request) {
        return operationsService.updateProposalStatus(
                currentBroker.id(), id, request.status(), request.proposedValue(), request.notes());
    }

    @DeleteMapping("/proposals/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProposal(@PathVariable UUID id) {
        operationsService.deleteProposal(currentBroker.id(), id);
    }

    // ---- Keys ----
    @GetMapping("/keys")
    public List<OperationsService.KeyResponse> listKeys() {
        return operationsService.listKeys(currentBroker.id());
    }

    @PostMapping("/keys")
    @ResponseStatus(HttpStatus.CREATED)
    public OperationsService.KeyResponse createKey(
            @Valid @RequestBody OperationsService.KeyRequest request) {
        return operationsService.createKey(currentBroker.id(), request);
    }

    @PostMapping("/keys/{id}/checkout")
    public OperationsService.KeyResponse checkoutKey(
            @PathVariable UUID id,
            @Valid @RequestBody OperationsService.KeyCheckoutRequest request) {
        return operationsService.checkoutKey(currentBroker.id(), id, request);
    }

    @PostMapping("/keys/{id}/return")
    public OperationsService.KeyResponse returnKey(@PathVariable UUID id) {
        return operationsService.returnKey(currentBroker.id(), id);
    }

    @DeleteMapping("/keys/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteKey(@PathVariable UUID id) {
        operationsService.deleteKey(currentBroker.id(), id);
    }
}
