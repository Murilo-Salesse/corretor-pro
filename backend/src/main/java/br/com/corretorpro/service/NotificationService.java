package br.com.corretorpro.service;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.Property;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.concurrent.CompletableFuture;

/**
 * Notifies brokers immediately when a new lead arrives from the public portal.
 * Uses Resend (https://resend.com) when RESEND_API_KEY is configured; logs in dev otherwise.
 */
@Slf4j
@Service
public class NotificationService {

    @Value("${app.notifications.resend-api-key:}")
    private String resendApiKey;

    @Value("${app.notifications.from-email:Kaza <onboarding@resend.dev>}")
    private String fromEmail;

    @Value("${app.frontend-url:http://localhost:4200}")
    private String frontendUrl;

    public void notifyNewPortalLead(Broker broker, Property property, Lead lead) {
        log.info("NEW LEAD NOTIFICATION -> broker={} ({}) | lead={} ({}) | property={} ({})",
                broker.getName(), broker.getEmail(), lead.getName(), lead.getPhone(),
                property.getCode(), property.getTitle());

        if (!StringUtils.hasText(resendApiKey)) {
            return;
        }

        CompletableFuture.runAsync(() -> sendResendEmail(broker, property, lead));
    }

    public void sendPasswordResetEmail(Broker broker, String rawToken) {
        String baseUrl = normalizeFrontendUrl();
        String resetLink = baseUrl + "/redefinir-senha?token=" + rawToken;

        log.info("PASSWORD RESET REQUESTED -> broker={} ({}) | link={}", broker.getName(), broker.getEmail(), resetLink);

        if (!StringUtils.hasText(resendApiKey)) {
            return;
        }

        CompletableFuture.runAsync(() -> sendResetEmailViaResend(broker, resetLink));
    }

    private void sendResetEmailViaResend(Broker broker, String resetLink) {
        try {
            String subject = "Redefinição de senha — Kaza";
            String html = """
                    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#1B2230;line-height:1.6;">
                      <h2 style="border-bottom:3px solid #C9A24B;padding-bottom:10px;margin-bottom:20px;">Redefinir sua senha no Kaza</h2>
                      <p>Olá <strong>%s</strong>,</p>
                      <p>Recebemos uma solicitação para redefinir a senha da sua conta. Clique no botão abaixo para criar uma nova senha:</p>
                      <p style="margin:28px 0;">
                        <a href="%s" style="display:inline-block;padding:12px 24px;background:#C9A24B;color:#ffffff;text-decoration:none;font-weight:bold;border-radius:6px;">
                          Redefinir minha senha
                        </a>
                      </p>
                      <p style="font-size:13px;color:#64748b;">Este link expira em <strong>30 minutos</strong> e pode ser usado apenas uma vez.</p>
                      <p style="font-size:13px;color:#64748b;">Se você não solicitou esta alteração, pode ignorar este e-mail com segurança — sua senha atual permanece inalterada.</p>
                    </div>
                    """.formatted(escape(broker.getName()), escape(resetLink));

            String json = """
                    {"from":"%s","to":["%s"],"subject":"%s","html":"%s"}"""
                    .formatted(jsonEscape(fromEmail), jsonEscape(broker.getEmail()), jsonEscape(subject), jsonEscape(html));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.resend.com/emails"))
                    .header("Authorization", "Bearer " + resendApiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 300) {
                log.warn("Resend password reset email failed ({}): {}", response.statusCode(), response.body());
            }
        } catch (Exception ex) {
            log.warn("Failed to send password reset e-mail", ex);
        }
    }

    private String normalizeFrontendUrl() {
        String clean = frontendUrl == null ? "http://localhost:4200" : frontendUrl.trim().replaceAll("/+$", "");
        if (!clean.startsWith("http://") && !clean.startsWith("https://")) {
            clean = "https://" + clean;
        }
        return clean;
    }

    private void sendResendEmail(Broker broker, Property property, Lead lead) {
        try {
            String subject = "Novo interesse no imóvel " + property.getCode() + " — " + lead.getName();
            String html = """
                    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#1B2430;">
                      <h2 style="border-bottom:3px solid #CFA041;padding-bottom:8px;">Novo Lead recebido na Kaza</h2>
                      <p>Olá <strong>%s</strong>, um cliente demonstrou interesse em um imóvel do seu portal:</p>
                      <ul>
                        <li><strong>Imóvel:</strong> %s (%s)</li>
                        <li><strong>Cliente:</strong> %s</li>
                        <li><strong>Telefone / WhatsApp:</strong> %s</li>
                        <li><strong>E-mail:</strong> %s</li>
                        <li><strong>Mensagem:</strong> %s</li>
                      </ul>
                      <p><a href="%s/leads" style="display:inline-block;padding:10px 18px;background:#CFA041;color:#fff;text-decoration:none;font-weight:bold;">Abrir Funil de Clientes</a></p>
                    </div>
                    """.formatted(
                    escape(broker.getName()),
                    escape(property.getTitle()),
                    escape(property.getCode()),
                    escape(lead.getName()),
                    escape(lead.getPhone() != null ? lead.getPhone() : "-"),
                    escape(lead.getEmail() != null ? lead.getEmail() : "-"),
                    escape(lead.getNotes() != null ? lead.getNotes() : "-"),
                    frontendUrl.replaceAll("/+$", "")
            );

            String json = """
                    {"from":"%s","to":["%s"],"subject":"%s","html":"%s"}"""
                    .formatted(jsonEscape(fromEmail), jsonEscape(broker.getEmail()), jsonEscape(subject), jsonEscape(html));

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.resend.com/emails"))
                    .header("Authorization", "Bearer " + resendApiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 300) {
                log.warn("Resend email failed ({}): {}", response.statusCode(), response.body());
            }
        } catch (Exception ex) {
            log.warn("Failed to send lead notification e-mail", ex);
        }
    }

    private String escape(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    private String jsonEscape(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "");
    }
}
