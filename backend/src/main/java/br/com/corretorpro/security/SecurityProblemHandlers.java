package br.com.corretorpro.security;

import br.com.corretorpro.exception.ProblemDetailFactory;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.server.resource.web.BearerTokenAuthenticationEntryPoint;
import org.springframework.security.oauth2.server.resource.web.access.BearerTokenAccessDeniedHandler;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * 401/403 raised by the security filter chain happen before Spring MVC, so the
 * GlobalExceptionHandler never sees them. These handlers keep the standard
 * WWW-Authenticate header and add a problem+json body in Portuguese.
 */
public final class SecurityProblemHandlers {

    private SecurityProblemHandlers() {
    }

    public static AuthenticationEntryPoint authenticationEntryPoint() {
        BearerTokenAuthenticationEntryPoint delegate = new BearerTokenAuthenticationEntryPoint();
        return (request, response, ex) -> {
            delegate.commence(request, response, ex); // sets 401 + WWW-Authenticate
            String detail = request.getHeader("Authorization") != null
                    ? "Token inválido ou expirado"
                    : "Autenticação necessária";
            write(response, HttpStatus.UNAUTHORIZED, detail);
        };
    }

    public static AccessDeniedHandler accessDeniedHandler() {
        BearerTokenAccessDeniedHandler delegate = new BearerTokenAccessDeniedHandler();
        return (request, response, ex) -> {
            delegate.handle(request, response, ex); // sets 403 + WWW-Authenticate
            write(response, HttpStatus.FORBIDDEN, ProblemDetailFactory.defaultDetailFor(HttpStatus.FORBIDDEN));
        };
    }

    static void write(HttpServletResponse response, HttpStatus status, String detail) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write("""
                {"status":%d,"title":"%s","detail":"%s"}"""
                .formatted(status.value(), ProblemDetailFactory.titleFor(status), detail));
    }
}
