package br.com.corretorpro.controller;

import br.com.corretorpro.dto.request.ChangePasswordRequest;
import br.com.corretorpro.dto.request.ForgotPasswordRequest;
import br.com.corretorpro.dto.request.LoginRequest;
import br.com.corretorpro.dto.request.RegisterRequest;
import br.com.corretorpro.dto.request.ResetPasswordRequest;
import br.com.corretorpro.dto.request.UpdateProfileRequest;
import br.com.corretorpro.dto.response.AuthResponse;
import br.com.corretorpro.dto.response.BrokerResponse;
import br.com.corretorpro.security.CurrentBroker;
import br.com.corretorpro.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final CurrentBroker currentBroker;

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/forgot-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
    }

    @PostMapping("/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
    }

    /** Returns the logged-in broker (requires a valid token). */
    @GetMapping("/me")
    public BrokerResponse me() {
        return authService.me(currentBroker.id());
    }

    /** Changes the logged-in broker's password and clears the mustChangePassword flag. */
    @PostMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(currentBroker.id(), request);
    }

    @PutMapping("/profile")
    public BrokerResponse updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return authService.updateProfile(currentBroker.id(), request);
    }
}
