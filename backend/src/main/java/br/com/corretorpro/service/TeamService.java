package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.CreateTeamMemberRequest;
import br.com.corretorpro.dto.response.TeamMemberResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Deal;
import br.com.corretorpro.entity.enums.BrokerPlan;
import br.com.corretorpro.entity.enums.BrokerRole;
import br.com.corretorpro.entity.enums.DealStatus;
import br.com.corretorpro.exception.BadRequestException;
import br.com.corretorpro.exception.ConflictException;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.DealRepository;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TeamService {

    private final BrokerRepository brokerRepository;
    private final PropertyRepository propertyRepository;
    private final LeadRepository leadRepository;
    private final DealRepository dealRepository;
    private final PasswordEncoder passwordEncoder;

    private Broker requireAgencyOwner(UUID ownerId) {
        Broker owner = brokerRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        if (owner.getAgencyId() != null) {
            throw new BadRequestException("Apenas o gestor da imobiliária pode gerenciar a equipe");
        }
        if (owner.getPlan() != BrokerPlan.ENTERPRISE && owner.getRole() != BrokerRole.ADMIN) {
            throw new BadRequestException("Gestão de equipe disponível apenas no plano Imobiliária");
        }
        return owner;
    }

    @Transactional(readOnly = true)
    public Broker resolveTargetBroker(UUID currentBrokerId, UUID assignedBrokerId) {
        if (assignedBrokerId != null && !assignedBrokerId.equals(currentBrokerId)) {
            return brokerRepository.findByIdAndAgencyId(assignedBrokerId, currentBrokerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Corretor da equipe não encontrado"));
        }
        return brokerRepository.findById(currentBrokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
    }

    @Transactional(readOnly = true)
    public List<UUID> visibleBrokerIds(UUID brokerId) {
        java.util.List<UUID> ids = new java.util.ArrayList<>();
        ids.add(brokerId);
        brokerRepository.findAllByAgencyIdOrderByCreatedAtDesc(brokerId)
                .forEach(m -> ids.add(m.getId()));
        return ids;
    }

    @Transactional(readOnly = true)
    public List<TeamMemberResponse> listMembers(UUID ownerId) {
        requireAgencyOwner(ownerId);
        return brokerRepository.findAllByAgencyIdOrderByCreatedAtDesc(ownerId).stream()
                .map(this::toMemberResponse)
                .toList();
    }

    @Transactional
    public TeamMemberResponse createMember(UUID ownerId, CreateTeamMemberRequest request) {
        Broker owner = requireAgencyOwner(ownerId);
        String email = BrokerService.normalizeEmail(request.email());
        if (brokerRepository.existsByEmail(email)) {
            throw new ConflictException("Já existe uma conta cadastrada com este e-mail");
        }

        Broker member = new Broker();
        member.setName(request.name().trim());
        member.setEmail(email);
        member.setPasswordHash(passwordEncoder.encode(request.password()));
        member.setPhone(StringUtils.hasText(request.phone()) ? request.phone().trim() : null);
        member.setCreci(StringUtils.hasText(request.creci()) ? request.creci().trim() : null);
        member.setRole(BrokerRole.BROKER);
        member.setPlan(BrokerPlan.ENTERPRISE);
        member.setAgencyId(owner.getId());
        member.setDefaultCommissionRate(request.defaultCommissionRate() != null
                ? request.defaultCommissionRate()
                : new BigDecimal("3.00"));
        member.setActive(true);
        member.setMustChangePassword(true);
        member.setCity(owner.getCity());
        member.setState(owner.getState());
        member.setPrimaryColor(owner.getPrimaryColor());

        return toMemberResponse(brokerRepository.saveAndFlush(member));
    }

    @Transactional
    public TeamMemberResponse updateMemberStatus(UUID ownerId, UUID memberId, boolean active) {
        requireAgencyOwner(ownerId);
        Broker member = brokerRepository.findByIdAndAgencyId(memberId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor da equipe não encontrado"));
        member.setActive(active);
        return toMemberResponse(brokerRepository.saveAndFlush(member));
    }

    @Transactional
    public void resetMemberPassword(UUID ownerId, UUID memberId, String temporaryPassword) {
        requireAgencyOwner(ownerId);
        Broker member = brokerRepository.findByIdAndAgencyId(memberId, ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor da equipe não encontrado"));
        member.setPasswordHash(passwordEncoder.encode(temporaryPassword));
        member.setMustChangePassword(true);
        brokerRepository.save(member);
    }

    private TeamMemberResponse toMemberResponse(Broker member) {
        long props = propertyRepository.countByBrokerId(member.getId());
        long leads = leadRepository.findAllByBrokerIdOrderByCreatedAtDesc(member.getId()).size();
        List<Deal> deals = dealRepository.findAllByBrokerIdOrderByClosedAtDescCreatedAtDesc(member.getId());
        BigDecimal totalCommission = deals.stream()
                .filter(d -> d.getStatus() == DealStatus.RECEIVED)
                .map(Deal::getCommissionValue)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return TeamMemberResponse.from(member, props, leads, deals.size(), totalCommission);
    }
}
