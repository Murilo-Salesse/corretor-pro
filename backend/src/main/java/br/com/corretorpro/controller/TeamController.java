package br.com.corretorpro.controller;

import br.com.corretorpro.dto.request.CreateTeamMemberRequest;
import br.com.corretorpro.dto.request.ResetPasswordRequest;
import br.com.corretorpro.dto.request.UpdateBrokerStatusRequest;
import br.com.corretorpro.dto.response.TeamMemberResponse;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.TeamService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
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
@RequestMapping("/api/team")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;
    private final CurrentBroker currentBroker;

    @GetMapping
    public List<TeamMemberResponse> list() {
        return teamService.listMembers(currentBroker.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TeamMemberResponse create(@Valid @RequestBody CreateTeamMemberRequest request) {
        return teamService.createMember(currentBroker.id(), request);
    }

    @PatchMapping("/{id}/status")
    public TeamMemberResponse updateStatus(@PathVariable UUID id,
                                           @Valid @RequestBody UpdateBrokerStatusRequest request) {
        return teamService.updateMemberStatus(currentBroker.id(), id, request.active());
    }

    @PostMapping("/{id}/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@PathVariable UUID id,
                              @Valid @RequestBody ResetPasswordRequest request) {
        teamService.resetMemberPassword(currentBroker.id(), id, request.newPassword());
    }
}
