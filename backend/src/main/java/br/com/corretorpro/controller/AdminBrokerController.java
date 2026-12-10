package br.com.corretorpro.controller;

import br.com.corretorpro.dto.request.CreateBrokerRequest;
import br.com.corretorpro.dto.request.ResetPasswordRequest;
import br.com.corretorpro.dto.request.UpdateBrokerPlanRequest;
import br.com.corretorpro.dto.request.UpdateBrokerStatusRequest;
import br.com.corretorpro.dto.response.BrokerResponse;
import br.com.corretorpro.dto.response.PageResponse;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.BrokerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Broker account management. Everything under /api/admin requires ROLE_ADMIN.
 */
@RestController
@RequestMapping("/api/admin/brokers")
@RequiredArgsConstructor
public class AdminBrokerController {

    private final BrokerService brokerService;
    private final CurrentBroker currentBroker;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BrokerResponse create(@Valid @RequestBody CreateBrokerRequest request) {
        return brokerService.create(request);
    }

    @GetMapping
    public PageResponse<BrokerResponse> list(@PageableDefault(size = 20, sort = "name") Pageable pageable) {
        return brokerService.list(pageable);
    }

    @PatchMapping("/{id}/status")
    public BrokerResponse updateStatus(@PathVariable UUID id,
                                       @Valid @RequestBody UpdateBrokerStatusRequest request) {
        return brokerService.updateStatus(id, request.active(), currentBroker.id());
    }

    @PatchMapping("/{id}/plan")
    public BrokerResponse updatePlan(@PathVariable UUID id,
                                     @Valid @RequestBody UpdateBrokerPlanRequest request) {
        return brokerService.updatePlan(id, request.plan());
    }

    @PostMapping("/{id}/reset-password")
    public BrokerResponse resetPassword(@PathVariable UUID id,
                                        @Valid @RequestBody ResetPasswordRequest request) {
        return brokerService.resetPassword(id, request);
    }
}
