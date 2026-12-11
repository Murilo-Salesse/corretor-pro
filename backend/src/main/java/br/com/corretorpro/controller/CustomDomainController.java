package br.com.corretorpro.controller;

import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.CustomDomainService;
import br.com.corretorpro.service.CustomDomainService.DomainAvailabilityResponse;
import br.com.corretorpro.service.CustomDomainService.DomainVerifyResponse;
import br.com.corretorpro.service.CustomDomainService.ResolvedDomainResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class CustomDomainController {

    private final CustomDomainService customDomainService;
    private final CurrentBroker currentBroker;

    @GetMapping("/api/domain/check-availability")
    public DomainAvailabilityResponse checkAvailability(@RequestParam String domain) {
        return customDomainService.checkAvailability(currentBroker.id(), domain);
    }

    @PostMapping("/api/domain/verify")
    public DomainVerifyResponse verifyDns() {
        return customDomainService.verifyDns(currentBroker.id());
    }

    @GetMapping("/api/public/domain/resolve")
    public ResolvedDomainResponse resolvePublicDomain(@RequestParam String host) {
        return customDomainService.resolvePublicDomain(host);
    }
}
