package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.ChangePasswordRequest;
import br.com.corretorpro.dto.request.ForgotPasswordRequest;
import br.com.corretorpro.dto.request.LoginRequest;
import br.com.corretorpro.dto.request.RegisterRequest;
import br.com.corretorpro.dto.request.ResetPasswordRequest;
import br.com.corretorpro.dto.request.UpdateProfileRequest;
import br.com.corretorpro.dto.response.AuthResponse;
import br.com.corretorpro.dto.response.BrokerResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.PasswordResetToken;
import br.com.corretorpro.entity.enums.BrokerRole;
import br.com.corretorpro.entity.enums.SubscriptionStatus;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.exception.ConflictException;
import br.com.corretorpro.exception.InvalidCredentialsException;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.PasswordResetTokenRepository;
import br.com.corretorpro.security.TokenService;
import br.com.corretorpro.security.TokenService.IssuedToken;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final Duration RESET_TOKEN_TTL = Duration.ofMinutes(30);

    private final BrokerRepository brokerRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final AsaasClient asaasClient;
    private final SubscriptionService subscriptionService;
    private final NotificationService notificationService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = BrokerService.normalizeEmail(request.email());
        if (brokerRepository.existsByEmail(email)) {
            throw new ConflictException("Já existe uma conta cadastrada com este e-mail");
        }
        String cleanDoc = request.cpfCnpj().replaceAll("\\D", "");
        if (cleanDoc.length() != 11 && cleanDoc.length() != 14) {
            throw new BadRequestException("Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido");
        }

        Broker broker = new Broker();
        broker.setName(request.name().trim());
        broker.setEmail(email);
        broker.setPasswordHash(passwordEncoder.encode(request.password()));
        broker.setPhone(request.phone().trim());
        broker.setCpfCnpj(cleanDoc);
        broker.setRole(BrokerRole.BROKER);
        broker.setPlan(request.plan());
        broker.setActive(true);
        broker.setMustChangePassword(false);
        broker.setSubscriptionStatus(SubscriptionStatus.TRIAL);
        java.time.LocalDate firstDueDate = java.time.LocalDate.now().plusDays(5);
        broker.setNextDueDate(firstDueDate);

        if (asaasClient.isConfigured()) {
            String customerId = asaasClient.createCustomer(
                    broker.getName(), broker.getEmail(), broker.getPhone(), cleanDoc
            );
            AsaasClient.CreatedSubscription created = asaasClient.createSubscription(
                    customerId,
                    "Assinatura Kaza - Plano " + request.plan().name(),
                    subscriptionService.priceForPlan(request.plan()),
                    firstDueDate,
                    request.billingType()
            );
            broker.setAsaasCustomerId(customerId);
            broker.setAsaasSubscriptionId(created.subscriptionId());
            broker.setPaymentLink(created.paymentLink());
        }

        Broker saved = brokerRepository.saveAndFlush(broker);
        IssuedToken token = tokenService.generate(saved);
        return AuthResponse.bearer(token.value(), token.expiresAt(), BrokerResponse.from(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Broker broker = brokerRepository.findByEmail(BrokerService.normalizeEmail(request.email()))
                .filter(Broker::isActive)
                .filter(b -> passwordEncoder.matches(request.password(), b.getPasswordHash()))
                .orElseThrow(InvalidCredentialsException::new);

        IssuedToken token = tokenService.generate(broker);
        return AuthResponse.bearer(token.value(), token.expiresAt(), BrokerResponse.from(broker));
    }

    @Transactional(readOnly = true)
    public BrokerResponse me(UUID brokerId) {
        return brokerRepository.findById(brokerId)
                .map(BrokerResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
    }

    @Transactional
    public void changePassword(UUID brokerId, ChangePasswordRequest request) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));

        if (!passwordEncoder.matches(request.currentPassword(), broker.getPasswordHash())) {
            throw new BadRequestException("Senha atual incorreta");
        }
        if (passwordEncoder.matches(request.newPassword(), broker.getPasswordHash())) {
            throw new BadRequestException("A nova senha deve ser diferente da senha atual");
        }

        broker.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        broker.setMustChangePassword(false);
        brokerRepository.save(broker);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String email = BrokerService.normalizeEmail(request.email());
        Broker broker = brokerRepository.findByEmail(email)
                .filter(Broker::isActive)
                .orElse(null);

        // Always return silently to prevent e-mail enumeration
        if (broker == null) {
            return;
        }

        passwordResetTokenRepository.deleteByBrokerId(broker.getId());
        passwordResetTokenRepository.flush();

        byte[] randomBytes = new byte[32];
        SECURE_RANDOM.nextBytes(randomBytes);
        String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setBroker(broker);
        resetToken.setTokenHash(sha256Hex(rawToken));
        resetToken.setExpiresAt(Instant.now().plus(RESET_TOKEN_TTL));
        passwordResetTokenRepository.save(resetToken);

        notificationService.sendPasswordResetEmail(broker, rawToken);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        String tokenHash = sha256Hex(request.token().trim());
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BadRequestException("Link de redefinição inválido ou expirado. Solicite um novo."));

        if (resetToken.getUsedAt() != null || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Link de redefinição inválido ou expirado. Solicite um novo.");
        }

        Broker broker = resetToken.getBroker();
        if (!broker.isActive()) {
            throw new BadRequestException("Conta inativa. Entre em contato com o suporte.");
        }

        broker.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        broker.setMustChangePassword(false);
        resetToken.setUsedAt(Instant.now());

        brokerRepository.save(broker);
        passwordResetTokenRepository.save(resetToken);
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }

    @Transactional
    public BrokerResponse updateProfile(UUID brokerId, UpdateProfileRequest request) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));

        String normalizedSlug = StringUtils.hasText(request.slug())
                ? request.slug().trim().toLowerCase(Locale.ROOT)
                : null;

        if (normalizedSlug != null && brokerRepository.existsBySlugAndIdNot(normalizedSlug, brokerId)) {
            throw new ConflictException("Este link personalizado já está em uso");
        }

        broker.setName(request.name().trim());
        broker.setPhone(StringUtils.hasText(request.phone()) ? request.phone().trim() : null);
        broker.setCreci(StringUtils.hasText(request.creci()) ? request.creci().trim() : null);
        broker.setBio(StringUtils.hasText(request.bio()) ? request.bio().trim() : null);
        broker.setInstagram(StringUtils.hasText(request.instagram()) ? request.instagram().trim() : null);
        broker.setFacebook(StringUtils.hasText(request.facebook()) ? request.facebook().trim() : null);
        broker.setYoutube(StringUtils.hasText(request.youtube()) ? request.youtube().trim() : null);
        broker.setLinkedin(StringUtils.hasText(request.linkedin()) ? request.linkedin().trim() : null);
        broker.setTiktok(StringUtils.hasText(request.tiktok()) ? request.tiktok().trim() : null);
        broker.setWebsite(StringUtils.hasText(request.website()) ? request.website().trim() : null);
        broker.setCity(StringUtils.hasText(request.city()) ? request.city().trim() : null);
        broker.setState(StringUtils.hasText(request.state()) ? request.state().trim().toUpperCase(Locale.ROOT) : null);
        broker.setBusinessHours(StringUtils.hasText(request.businessHours()) ? request.businessHours().trim() : null);
        broker.setAboutPhotoUrl(StringUtils.hasText(request.aboutPhotoUrl()) ? request.aboutPhotoUrl().trim() : null);
        broker.setStartedYear(request.startedYear());
        broker.setAttendantsJson(StringUtils.hasText(request.attendantsJson()) ? request.attendantsJson().trim() : null);
        broker.setSeoTitle(StringUtils.hasText(request.seoTitle()) ? request.seoTitle().trim() : null);
        broker.setSeoDescription(StringUtils.hasText(request.seoDescription()) ? request.seoDescription().trim() : null);
        broker.setSeoKeywords(StringUtils.hasText(request.seoKeywords()) ? request.seoKeywords().trim() : null);
        broker.setSeoSecondaryCities(StringUtils.hasText(request.seoSecondaryCities()) ? request.seoSecondaryCities().trim() : null);
        broker.setOgImageUrl(StringUtils.hasText(request.ogImageUrl()) ? request.ogImageUrl().trim() : null);
        broker.setGoogleAnalyticsId(StringUtils.hasText(request.googleAnalyticsId()) ? request.googleAnalyticsId().trim() : null);
        broker.setMetaPixelId(StringUtils.hasText(request.metaPixelId()) ? request.metaPixelId().trim() : null);

        // White-label branding only for PRO / ENTERPRISE
        if (broker.getPlan() != null && broker.getPlan().supportsWhiteLabel()) {
            broker.setSlug(normalizedSlug);
            broker.setLogoUrl(StringUtils.hasText(request.logoUrl()) ? request.logoUrl().trim() : null);
            broker.setBannerUrl(StringUtils.hasText(request.bannerUrl()) ? request.bannerUrl().trim() : null);
            broker.setPrimaryColor(StringUtils.hasText(request.primaryColor()) ? request.primaryColor().trim() : "#CFA041");

            String normalizedDomain = CustomDomainService.normalizeDomain(request.customDomain());
            if (normalizedDomain != null && brokerRepository.existsByCustomDomainAndIdNot(normalizedDomain, brokerId)) {
                throw new ConflictException("Este domínio personalizado já está em uso por outro corretor");
            }
            boolean domainChanged = !java.util.Objects.equals(broker.getCustomDomain(), normalizedDomain);
            broker.setCustomDomain(normalizedDomain);
            if (domainChanged) {
                broker.setCustomDomainVerified(false);
            }
        }

        return BrokerResponse.from(brokerRepository.saveAndFlush(broker));
    }
}
