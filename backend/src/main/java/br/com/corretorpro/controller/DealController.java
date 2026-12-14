package br.com.corretorpro.controller;

import br.com.corretorpro.dto.request.DealRequest;
import br.com.corretorpro.dto.response.DealResponse;
import br.com.corretorpro.dto.response.FinanceSummaryResponse;
import br.com.corretorpro.entity.enums.DealStatus;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.DealService;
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

import java.math.BigDecimal;
import java.util.UUID;

@RestController
@RequestMapping("/api/deals")
@RequiredArgsConstructor
public class DealController {

    private final DealService dealService;
    private final CurrentBroker currentBroker;

    @GetMapping("/summary")
    public FinanceSummaryResponse summary() {
        return dealService.getSummary(currentBroker.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DealResponse create(@Valid @RequestBody DealRequest request) {
        return dealService.create(currentBroker.id(), request);
    }

    @PatchMapping("/{id}/status")
    public DealResponse updateStatus(@PathVariable UUID id, @Valid @RequestBody UpdateDealStatusRequest request) {
        return dealService.updateStatus(currentBroker.id(), id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        dealService.delete(currentBroker.id(), id);
    }

    @PatchMapping("/goal")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updateGoal(@RequestBody UpdateGoalRequest request) {
        dealService.updateMonthlyGoal(currentBroker.id(), request.monthlyGoal());
    }

    public record UpdateDealStatusRequest(@NotNull DealStatus status) {}
    public record UpdateGoalRequest(BigDecimal monthlyGoal) {}
}
