package br.com.corretorpro.controller;

import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.MetricsService;
import br.com.corretorpro.service.MetricsService.BrokerMetricsResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/metrics")
@RequiredArgsConstructor
public class MetricsController {

    private final MetricsService metricsService;
    private final CurrentBroker currentBroker;

    @GetMapping
    public BrokerMetricsResponse getMetrics() {
        return metricsService.getBrokerMetrics(currentBroker.id());
    }
}
