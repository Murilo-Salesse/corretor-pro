package br.com.corretorpro.controller;

import br.com.corretorpro.service.PlanPricingService;
import br.com.corretorpro.service.PlanPricingService.PlanPricingItemRequest;
import br.com.corretorpro.service.PlanPricingService.PlanPricingResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PlanPricingController {

    private final PlanPricingService planPricingService;

    @GetMapping("/api/public/plans")
    public List<PlanPricingResponse> listPublicPlans() {
        return planPricingService.listAll();
    }

    @PutMapping("/api/admin/plans")
    public List<PlanPricingResponse> updatePlans(@RequestBody List<PlanPricingItemRequest> items) {
        return planPricingService.updateAll(items);
    }
}
