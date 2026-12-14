package br.com.corretorpro.controller;

import br.com.corretorpro.dto.response.DashboardResponse;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final CurrentBroker currentBroker;

    @GetMapping
    public DashboardResponse get() {
        return dashboardService.getDashboard(currentBroker.id());
    }
}
