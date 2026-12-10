package br.com.corretorpro.security;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.repository.BrokerRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;
import java.util.UUID;

/**
 * Enforces account state on every authenticated request:
 * - Deactivated brokers are blocked immediately, even with an unexpired JWT (401).
 * - Brokers with mustChangePassword=true can only call /api/auth/me and /api/auth/change-password (403).
 */
@RequiredArgsConstructor
public class BrokerAccountFilter extends OncePerRequestFilter {

    private static final Set<String> ALLOWED_WHEN_MUST_CHANGE_PASSWORD = Set.of(
            "/api/auth/me",
            "/api/auth/change-password"
    );

    private final BrokerRepository brokerRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (!(authentication instanceof JwtAuthenticationToken jwtAuth)) {
            filterChain.doFilter(request, response);
            return;
        }

        UUID brokerId = UUID.fromString(jwtAuth.getToken().getSubject());
        Broker broker = brokerRepository.findById(brokerId).orElse(null);

        if (broker == null || !broker.isActive()) {
            SecurityContextHolder.clearContext();
            SecurityProblemHandlers.write(response, HttpStatus.UNAUTHORIZED, "Conta desativada ou inexistente");
            return;
        }

        if (broker.isMustChangePassword() && !ALLOWED_WHEN_MUST_CHANGE_PASSWORD.contains(request.getRequestURI())) {
            SecurityProblemHandlers.write(response, HttpStatus.FORBIDDEN,
                    "Você precisa alterar sua senha antes de continuar");
            return;
        }

        filterChain.doFilter(request, response);
    }
}
