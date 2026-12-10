package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.ChangePasswordRequest;
import br.com.corretorpro.dto.request.LoginRequest;
import br.com.corretorpro.dto.request.UpdateProfileRequest;
import br.com.corretorpro.dto.response.AuthResponse;
import br.com.corretorpro.dto.response.BrokerResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.exception.ConflictException;
import br.com.corretorpro.exception.InvalidCredentialsException;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.security.TokenService;
import br.com.corretorpro.security.TokenService.IssuedToken;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final BrokerRepository brokerRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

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
        broker.setCity(StringUtils.hasText(request.city()) ? request.city().trim() : null);
        broker.setState(StringUtils.hasText(request.state()) ? request.state().trim().toUpperCase(Locale.ROOT) : null);
        broker.setBusinessHours(StringUtils.hasText(request.businessHours()) ? request.businessHours().trim() : null);
        broker.setAboutPhotoUrl(StringUtils.hasText(request.aboutPhotoUrl()) ? request.aboutPhotoUrl().trim() : null);
        broker.setStartedYear(request.startedYear());

        // White-label branding only for PRO / ENTERPRISE
        if (broker.getPlan() != null && broker.getPlan().supportsWhiteLabel()) {
            broker.setSlug(normalizedSlug);
            broker.setLogoUrl(StringUtils.hasText(request.logoUrl()) ? request.logoUrl().trim() : null);
            broker.setBannerUrl(StringUtils.hasText(request.bannerUrl()) ? request.bannerUrl().trim() : null);
            broker.setPrimaryColor(StringUtils.hasText(request.primaryColor()) ? request.primaryColor().trim() : "#CFA041");
        }

        return BrokerResponse.from(brokerRepository.saveAndFlush(broker));
    }
}
