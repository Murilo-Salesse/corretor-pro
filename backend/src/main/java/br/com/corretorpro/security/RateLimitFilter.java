package br.com.corretorpro.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Simple in-memory per-IP rate limiter for sensitive public endpoints:
 * - POST /api/auth/login: 10 requests / minute
 * - POST /api/public/properties/{id}/leads: 5 requests / minute
 */
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000L;
    private static final int LOGIN_LIMIT = 10;
    private static final int PUBLIC_LEAD_LIMIT = 5;

    private final Map<String, Deque<Long>> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        if (!"POST".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        String uri = request.getRequestURI();
        int limit = 0;
        String bucketPrefix = null;

        if ("/api/auth/login".equals(uri) || "/api/auth/register".equals(uri)) {
            limit = LOGIN_LIMIT;
            bucketPrefix = "auth:";
        } else if (uri.startsWith("/api/public/properties/") && uri.endsWith("/leads")) {
            limit = PUBLIC_LEAD_LIMIT;
            bucketPrefix = "lead:";
        }

        if (bucketPrefix != null && !allowRequest(bucketPrefix + clientIp(request), limit)) {
            SecurityProblemHandlers.write(response, HttpStatus.TOO_MANY_REQUESTS,
                    "Muitas requisições em pouco tempo. Aguarde um minuto e tente novamente.");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean allowRequest(String key, int maxRequests) {
        long now = System.currentTimeMillis();
        Deque<Long> timestamps = buckets.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && now - timestamps.peekFirst() > WINDOW_MS) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= maxRequests) {
                return false;
            }
            timestamps.addLast(now);
            return true;
        }
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            // Use the rightmost entry added by the trusted reverse proxy (prevents client spoofing)
            String[] parts = forwarded.split(",");
            return parts[parts.length - 1].trim();
        }
        return request.getRemoteAddr();
    }
}
