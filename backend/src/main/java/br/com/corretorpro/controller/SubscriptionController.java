package br.com.corretorpro.controller;

import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.SubscriptionService;
import br.com.corretorpro.service.SubscriptionService.SubscriptionInfo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/subscription")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;
    private final CurrentBroker currentBroker;

    @GetMapping("/me")
    public SubscriptionInfo me() {
        return subscriptionService.getMySubscription(currentBroker.id());
    }

    @PostMapping("/checkout")
    public SubscriptionInfo checkout(@Valid @RequestBody CheckoutRequest request) {
        return subscriptionService.subscribe(
                currentBroker.id(),
                request.plan(),
                request.cpfCnpj(),
                request.billingType()
        );
    }

    @PostMapping("/cancel")
    public SubscriptionInfo cancel() {
        return subscriptionService.cancel(currentBroker.id());
    }

    public record CheckoutRequest(
            @NotNull BrokerPlan plan,
            @NotBlank String cpfCnpj,
            String billingType
    ) {}
}
