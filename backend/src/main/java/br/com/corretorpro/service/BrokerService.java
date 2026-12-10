package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.CreateBrokerRequest;
import br.com.corretorpro.dto.request.ResetPasswordRequest;
import br.com.corretorpro.dto.response.BrokerResponse;
import br.com.corretorpro.dto.response.PageResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.BrokerRole;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.exception.ConflictException;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

/**
 * Broker account management (ADMIN only - enforced in SecurityConfig).
 */
@Service
@RequiredArgsConstructor
public class BrokerService {

    private final BrokerRepository brokerRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public BrokerResponse create(CreateBrokerRequest request) {
        String email = normalizeEmail(request.email());
        if (brokerRepository.existsByEmail(email)) {
            throw new ConflictException("E-mail já cadastrado");
        }

        Broker broker = new Broker();
        broker.setName(request.name().trim());
        broker.setEmail(email);
        broker.setPasswordHash(passwordEncoder.encode(request.password()));
        broker.setPhone(request.phone());
        broker.setCreci(request.creci());
        broker.setRole(request.role() != null ? request.role() : BrokerRole.BROKER);
        broker.setPlan(request.plan() != null ? request.plan() : BrokerPlan.PRO);
        broker.setMustChangePassword(true);

        return BrokerResponse.from(brokerRepository.saveAndFlush(broker));
    }

    @Transactional(readOnly = true)
    public PageResponse<BrokerResponse> list(Pageable pageable) {
        return PageResponse.from(brokerRepository.findAll(pageable).map(BrokerResponse::from));
    }

    @Transactional
    public BrokerResponse updateStatus(UUID brokerId, boolean active, UUID currentAdminId) {
        if (!active && brokerId.equals(currentAdminId)) {
            throw new BadRequestException("Você não pode desativar sua própria conta");
        }

        Broker broker = findOrThrow(brokerId);
        broker.setActive(active);
        return BrokerResponse.from(brokerRepository.saveAndFlush(broker));
    }

    @Transactional
    public BrokerResponse updatePlan(UUID brokerId, BrokerPlan plan) {
        Broker broker = findOrThrow(brokerId);
        broker.setPlan(plan);
        return BrokerResponse.from(brokerRepository.saveAndFlush(broker));
    }

    @Transactional
    public BrokerResponse resetPassword(UUID brokerId, ResetPasswordRequest request) {
        Broker broker = findOrThrow(brokerId);
        broker.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        broker.setMustChangePassword(true);
        return BrokerResponse.from(brokerRepository.saveAndFlush(broker));
    }

    private Broker findOrThrow(UUID brokerId) {
        return brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
