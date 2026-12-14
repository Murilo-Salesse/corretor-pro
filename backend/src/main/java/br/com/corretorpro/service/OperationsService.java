package br.com.corretorpro.service;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.PropertyKey;
import br.com.corretorpro.entity.PropertyProposal;
import br.com.corretorpro.entity.enums.KeyStatus;
import br.com.corretorpro.entity.enums.ProposalStatus;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.PropertyKeyRepository;
import br.com.corretorpro.repository.PropertyProposalRepository;
import br.com.corretorpro.repository.PropertyRepository;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OperationsService {

    private final PropertyProposalRepository proposalRepository;
    private final PropertyKeyRepository keyRepository;
    private final PropertyRepository propertyRepository;
    private final BrokerRepository brokerRepository;
    private final TeamService teamService;

    // ---- DTOs ----
    public record ProposalRequest(
            @NotNull UUID propertyId,
            @NotBlank String buyerName,
            String buyerPhone,
            @NotNull @Positive BigDecimal proposedValue,
            String paymentMethod,
            LocalDate validUntil,
            String notes
    ) {}

    public record ProposalResponse(
            UUID id,
            UUID propertyId,
            String propertyCode,
            String propertyTitle,
            String buyerName,
            String buyerPhone,
            BigDecimal proposedValue,
            String paymentMethod,
            ProposalStatus status,
            LocalDate validUntil,
            String notes,
            OffsetDateTime createdAt
    ) {
        static ProposalResponse from(PropertyProposal p) {
            return new ProposalResponse(
                    p.getId(),
                    p.getProperty().getId(),
                    p.getProperty().getCode(),
                    p.getProperty().getTitle(),
                    p.getBuyerName(),
                    p.getBuyerPhone(),
                    p.getProposedValue(),
                    p.getPaymentMethod(),
                    p.getStatus(),
                    p.getValidUntil(),
                    p.getNotes(),
                    p.getCreatedAt()
            );
        }
    }

    public record KeyRequest(
            @NotNull UUID propertyId,
            @NotBlank String code,
            String location,
            String notes
    ) {}

    public record KeyCheckoutRequest(
            @NotBlank String holderName,
            String holderPhone,
            OffsetDateTime expectedReturnAt,
            String notes
    ) {}

    public record KeyResponse(
            UUID id,
            UUID propertyId,
            String propertyCode,
            String propertyTitle,
            String code,
            String location,
            KeyStatus status,
            String holderName,
            String holderPhone,
            OffsetDateTime checkedOutAt,
            OffsetDateTime expectedReturnAt,
            String notes,
            OffsetDateTime createdAt
    ) {
        static KeyResponse from(PropertyKey k) {
            return new KeyResponse(
                    k.getId(),
                    k.getProperty().getId(),
                    k.getProperty().getCode(),
                    k.getProperty().getTitle(),
                    k.getCode(),
                    k.getLocation(),
                    k.getStatus(),
                    k.getHolderName(),
                    k.getHolderPhone(),
                    k.getCheckedOutAt(),
                    k.getExpectedReturnAt(),
                    k.getNotes(),
                    k.getCreatedAt()
            );
        }
    }

    // ---- Proposals ----
    @Transactional(readOnly = true)
    public List<ProposalResponse> listProposals(UUID brokerId) {
        return proposalRepository.findAllByBrokerIdInOrderByCreatedAtDesc(teamService.visibleBrokerIds(brokerId))
                .stream().map(ProposalResponse::from).toList();
    }

    @Transactional
    public ProposalResponse createProposal(UUID brokerId, ProposalRequest req) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        Property property = propertyRepository.findByIdAndBrokerIdIn(req.propertyId(), teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));

        PropertyProposal proposal = new PropertyProposal();
        proposal.setBroker(broker);
        proposal.setProperty(property);
        proposal.setBuyerName(req.buyerName().trim());
        proposal.setBuyerPhone(req.buyerPhone());
        proposal.setProposedValue(req.proposedValue());
        proposal.setPaymentMethod(req.paymentMethod());
        proposal.setValidUntil(req.validUntil());
        proposal.setNotes(req.notes());
        proposal.setStatus(ProposalStatus.PENDING);

        return ProposalResponse.from(proposalRepository.saveAndFlush(proposal));
    }

    @Transactional
    public ProposalResponse updateProposalStatus(UUID brokerId, UUID id, ProposalStatus status,
                                                 BigDecimal proposedValue, String notes) {
        PropertyProposal proposal = proposalRepository.findByIdAndBrokerIdIn(id, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Proposta não encontrada"));
        proposal.setStatus(status);
        if (proposedValue != null && proposedValue.compareTo(BigDecimal.ZERO) > 0) {
            proposal.setProposedValue(proposedValue);
        }
        if (notes != null && !notes.isBlank()) {
            String existing = proposal.getNotes();
            if (existing != null && !existing.isBlank()) {
                proposal.setNotes(existing + "\n" + notes.trim());
            } else {
                proposal.setNotes(notes.trim());
            }
        }
        return ProposalResponse.from(proposalRepository.saveAndFlush(proposal));
    }

    @Transactional
    public void deleteProposal(UUID brokerId, UUID id) {
        PropertyProposal proposal = proposalRepository.findByIdAndBrokerIdIn(id, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Proposta não encontrada"));
        proposalRepository.delete(proposal);
    }

    // ---- Keys ----
    @Transactional(readOnly = true)
    public List<KeyResponse> listKeys(UUID brokerId) {
        return keyRepository.findAllByBrokerIdInOrderByCreatedAtDesc(teamService.visibleBrokerIds(brokerId))
                .stream().map(KeyResponse::from).toList();
    }

    @Transactional
    public KeyResponse createKey(UUID brokerId, KeyRequest req) {
        Broker broker = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        Property property = propertyRepository.findByIdAndBrokerIdIn(req.propertyId(), teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));

        PropertyKey key = new PropertyKey();
        key.setBroker(broker);
        key.setProperty(property);
        key.setCode(req.code().trim());
        key.setLocation(req.location());
        key.setNotes(req.notes());
        key.setStatus(KeyStatus.AVAILABLE);

        return KeyResponse.from(keyRepository.saveAndFlush(key));
    }

    @Transactional
    public KeyResponse checkoutKey(UUID brokerId, UUID id, KeyCheckoutRequest req) {
        PropertyKey key = keyRepository.findByIdAndBrokerIdIn(id, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Chave não encontrada"));
        key.setStatus(KeyStatus.CHECKED_OUT);
        key.setHolderName(req.holderName().trim());
        key.setHolderPhone(req.holderPhone());
        key.setCheckedOutAt(OffsetDateTime.now());
        key.setExpectedReturnAt(req.expectedReturnAt());
        if (req.notes() != null) key.setNotes(req.notes());
        return KeyResponse.from(keyRepository.saveAndFlush(key));
    }

    @Transactional
    public KeyResponse returnKey(UUID brokerId, UUID id) {
        PropertyKey key = keyRepository.findByIdAndBrokerIdIn(id, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Chave não encontrada"));
        key.setStatus(KeyStatus.AVAILABLE);
        key.setHolderName(null);
        key.setHolderPhone(null);
        key.setCheckedOutAt(null);
        key.setExpectedReturnAt(null);
        return KeyResponse.from(keyRepository.saveAndFlush(key));
    }

    @Transactional
    public void deleteKey(UUID brokerId, UUID id) {
        PropertyKey key = keyRepository.findByIdAndBrokerIdIn(id, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Chave não encontrada"));
        keyRepository.delete(key);
    }
}
