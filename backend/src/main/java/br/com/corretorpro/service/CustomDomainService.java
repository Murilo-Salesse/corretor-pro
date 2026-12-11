package br.com.corretorpro.service;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import javax.naming.Context;
import javax.naming.directory.Attribute;
import javax.naming.directory.Attributes;
import javax.naming.directory.DirContext;
import javax.naming.directory.InitialDirContext;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Hashtable;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class CustomDomainService {

    private static final Pattern DOMAIN_PATTERN =
            Pattern.compile("^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$");

    private final BrokerRepository brokerRepository;

    @Value("${app.custom-domain.cname-target:cname.kaza.com.br}")
    private String cnameTarget;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    public record DomainAvailabilityResponse(
            String normalizedDomain,
            String rootDomain,
            String status, // AVAILABLE, REGISTERED, IN_USE_PLATFORM, EXTERNAL, INVALID, UNKNOWN
            String message,
            String registroBrUrl,
            String cnameTarget
    ) {}

    public record DomainVerifyResponse(
            String domain,
            boolean verified,
            String cnameTarget,
            List<String> foundRecords,
            String message
    ) {}

    public record ResolvedDomainResponse(
            UUID brokerId,
            String slug,
            String name
    ) {}

    public static String normalizeDomain(String raw) {
        if (!StringUtils.hasText(raw)) {
            return null;
        }
        String value = raw.trim().toLowerCase(Locale.ROOT);
        value = value.replaceFirst("^https?://", "");
        int slashIdx = value.indexOf('/');
        if (slashIdx >= 0) {
            value = value.substring(0, slashIdx);
        }
        int portIdx = value.indexOf(':');
        if (portIdx >= 0) {
            value = value.substring(0, portIdx);
        }
        while (value.endsWith(".")) {
            value = value.substring(0, value.length() - 1);
        }
        if (!StringUtils.hasText(value)) {
            return null;
        }
        if (!DOMAIN_PATTERN.matcher(value).matches()) {
            throw new BadRequestException("Endereço de domínio inválido. Exemplo: www.seunome.com.br");
        }
        return value;
    }

    public static String stripWww(String domain) {
        return domain.startsWith("www.") ? domain.substring(4) : domain;
    }

    @Transactional(readOnly = true)
    public DomainAvailabilityResponse checkAvailability(UUID brokerId, String rawDomain) {
        String normalized;
        try {
            normalized = normalizeDomain(rawDomain);
        } catch (BadRequestException ex) {
            return new DomainAvailabilityResponse(
                    rawDomain, "", "INVALID", ex.getMessage(), null, cnameTarget
            );
        }
        if (normalized == null) {
            return new DomainAvailabilityResponse(
                    "", "", "INVALID", "Digite um endereço para verificar. Ex: www.seunome.com.br", null, cnameTarget
            );
        }

        String rootDomain = stripWww(normalized);

        if (brokerRepository.existsByCustomDomainAndIdNot(normalized, brokerId)
                || brokerRepository.existsByCustomDomainAndIdNot(rootDomain, brokerId)
                || brokerRepository.existsByCustomDomainAndIdNot("www." + rootDomain, brokerId)) {
            return new DomainAvailabilityResponse(
                    normalized,
                    rootDomain,
                    "IN_USE_PLATFORM",
                    "Este endereço já está sendo usado por outro corretor na plataforma.",
                    null,
                    cnameTarget
            );
        }

        if (!rootDomain.endsWith(".br")) {
            return new DomainAvailabilityResponse(
                    normalized,
                    rootDomain,
                    "EXTERNAL",
                    "Domínio internacional detectado. Se você já possui este endereço (ex: GoDaddy, Hostinger), salve abaixo e siga o passo a passo de apontamento.",
                    null,
                    cnameTarget
            );
        }

        String registroUrl = "https://registro.br/busca-dominio/?fqdn=" + rootDomain;

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://rdap.registro.br/domain/" + rootDomain))
                    .timeout(Duration.ofSeconds(5))
                    .header("Accept", "application/rdap+json")
                    .GET()
                    .build();

            HttpResponse<Void> response = httpClient.send(request, HttpResponse.BodyHandlers.discarding());
            int code = response.statusCode();

            if (code == 404) {
                return new DomainAvailabilityResponse(
                        normalized,
                        rootDomain,
                        "AVAILABLE",
                        "Ótima notícia! O endereço " + rootDomain + " está livre para registro no Registro.br.",
                        registroUrl,
                        cnameTarget
                );
            }
            if (code == 200) {
                return new DomainAvailabilityResponse(
                        normalized,
                        rootDomain,
                        "REGISTERED",
                        "O endereço " + rootDomain + " já tem dono no Registro.br. Se ele já é seu, clique em Salvar e siga o passo a passo abaixo para conectar!",
                        registroUrl,
                        cnameTarget
                );
            }

            log.warn("RDAP Registro.br returned unexpected status {} for {}", code, rootDomain);
        } catch (Exception ex) {
            log.warn("Failed to query Registro.br RDAP for {}: {}", rootDomain, ex.getMessage());
        }

        return new DomainAvailabilityResponse(
                normalized,
                rootDomain,
                "UNKNOWN",
                "Não conseguimos consultar o Registro.br neste instante, mas você pode verificar manualmente no site oficial ou salvar se o domínio já for seu.",
                registroUrl,
                cnameTarget
        );
    }

    @Transactional
    public DomainVerifyResponse verifyDns(UUID brokerId) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));

        if (broker.getPlan() == null || !broker.getPlan().supportsWhiteLabel()) {
            throw new BadRequestException("Domínio personalizado está disponível apenas no Plano Profissional.");
        }

        String domain = broker.getCustomDomain();
        if (!StringUtils.hasText(domain)) {
            throw new BadRequestException("Salve primeiro o seu endereço personalizado antes de verificar a conexão.");
        }

        List<String> foundCnames = lookupCnameRecords(domain);
        String expected = cnameTarget.toLowerCase(Locale.ROOT);
        boolean matched = foundCnames.stream()
                .map(r -> r.toLowerCase(Locale.ROOT).replaceAll("\\.$", ""))
                .anyMatch(r -> r.equals(expected));

        broker.setCustomDomainVerified(matched);
        brokerRepository.saveAndFlush(broker);

        if (matched) {
            return new DomainVerifyResponse(
                    domain,
                    true,
                    cnameTarget,
                    foundCnames,
                    "Tudo certo! Seu domínio " + domain + " está apontado corretamente para a Kaza."
            );
        }

        String detail = foundCnames.isEmpty()
                ? "Ainda não encontramos o apontamento CNAME para " + domain + ". Se você acabou de configurar no Registro.br, aguarde de 15 minutos a 2 horas e tente novamente."
                : "Encontramos o apontamento atual para " + String.join(", ", foundCnames)
                        + ", mas o esperado é " + cnameTarget + ". Revise o passo 2 abaixo.";

        return new DomainVerifyResponse(domain, false, cnameTarget, foundCnames, detail);
    }

    @Transactional(readOnly = true)
    public ResolvedDomainResponse resolvePublicDomain(String rawHost) {
        String normalized = normalizeDomain(rawHost);
        if (normalized == null) {
            throw new ResourceNotFoundException("Domínio não encontrado");
        }
        String root = stripWww(normalized);
        Broker broker = brokerRepository.findByCustomDomain(normalized)
                .or(() -> brokerRepository.findByCustomDomain("www." + root))
                .or(() -> brokerRepository.findByCustomDomain(root))
                .filter(Broker::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Nenhum portal encontrado para este domínio"));

        return new ResolvedDomainResponse(broker.getId(), broker.getSlug(), broker.getName());
    }

    private List<String> lookupCnameRecords(String domain) {
        List<String> results = new ArrayList<>();
        try {
            Hashtable<String, String> env = new Hashtable<>();
            env.put(Context.INITIAL_CONTEXT_FACTORY, "com.sun.jndi.dns.DnsContextFactory");
            env.put("com.sun.jndi.dns.timeout.initial", "3000");
            env.put("com.sun.jndi.dns.timeout.retries", "1");
            DirContext ctx = new InitialDirContext(env);
            try {
                Attributes attrs = ctx.getAttributes(domain, new String[]{"CNAME"});
                Attribute cname = attrs.get("CNAME");
                if (cname != null) {
                    for (int i = 0; i < cname.size(); i++) {
                        results.add(String.valueOf(cname.get(i)));
                    }
                }
            } finally {
                ctx.close();
            }
        } catch (Exception ex) {
            log.debug("DNS CNAME lookup for {} returned no match: {}", domain, ex.getMessage());
        }
        return results;
    }
}
