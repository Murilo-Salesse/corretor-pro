package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.LeadInteractionRequest;
import br.com.corretorpro.dto.request.LeadRequest;
import br.com.corretorpro.dto.request.PublicLeadRequest;
import br.com.corretorpro.dto.response.LeadInteractionResponse;
import br.com.corretorpro.dto.response.LeadResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.LeadInteraction;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.enums.LeadSource;
import br.com.corretorpro.entity.enums.LeadStage;
import br.com.corretorpro.entity.enums.PropertyStatus;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.LeadInteractionRepository;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LeadService {

    private final LeadRepository leadRepository;
    private final LeadInteractionRepository interactionRepository;
    private final PropertyRepository propertyRepository;
    private final BrokerRepository brokerRepository;
    private final NotificationService notificationService;
    private final TeamService teamService;

    @Transactional(readOnly = true)
    public List<LeadResponse> listByBroker(UUID brokerId) {
        return leadRepository.findAllByBrokerIdInOrderByCreatedAtDesc(teamService.visibleBrokerIds(brokerId))
                .stream()
                .map(LeadResponse::from)
                .toList();
    }

    @Transactional
    public LeadResponse create(UUID brokerId, LeadRequest request) {
        Broker broker = teamService.resolveTargetBroker(brokerId, request.assignedBrokerId());
        Property property = resolveOwnedProperty(brokerId, request.propertyId());

        Lead lead = new Lead();
        lead.setBroker(broker);
        lead.setProperty(property);
        if (request.assignedBrokerId() != null) {
            lead.setBroker(teamService.resolveTargetBroker(brokerId, request.assignedBrokerId()));
        }
        lead.setName(request.name().trim());
        lead.setPhone(request.phone());
        lead.setEmail(request.email());
        lead.setStage(request.stage() != null ? request.stage() : LeadStage.NEW);
        lead.setSource(request.source() != null ? request.source() : LeadSource.MANUAL);
        lead.setNotes(request.notes());
        lead.setDesiredPurpose(request.desiredPurpose());
        lead.setDesiredType(request.desiredType());
        lead.setMaxBudget(request.maxBudget());
        lead.setDesiredCity(request.desiredCity());
        lead.setMinBedrooms(request.minBedrooms());

        return LeadResponse.from(leadRepository.saveAndFlush(lead));
    }

    @Transactional
    public LeadResponse captureFromPublicProperty(UUID propertyId, PublicLeadRequest request) {
        Property property = propertyRepository.findByIdAndStatus(propertyId, PropertyStatus.AVAILABLE)
                .filter(p -> p.getBroker().isActive())
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));

        Lead lead = new Lead();
        lead.setBroker(property.getBroker());
        lead.setProperty(property);
        lead.setName(request.name().trim());
        lead.setPhone(request.phone().trim());
        lead.setEmail(request.email());
        lead.setStage(LeadStage.NEW);
        lead.setSource(LeadSource.PUBLIC_PORTAL);
        lead.setNotes(request.message());
        lead.setDesiredPurpose(property.getPurpose());
        lead.setDesiredType(property.getType());
        lead.setDesiredCity(property.getCity());

        Lead saved = leadRepository.saveAndFlush(lead);
        notificationService.notifyNewPortalLead(property.getBroker(), property, saved);
        return LeadResponse.from(saved);
    }

    @Transactional
    public LeadResponse captureFromPublicPortal(String brokerKey, PublicLeadRequest request) {
        Broker broker;
        try {
            UUID id = UUID.fromString(brokerKey);
            broker = brokerRepository.findById(id)
                    .filter(Broker::isActive)
                    .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        } catch (IllegalArgumentException ignored) {
            broker = brokerRepository.findBySlug(brokerKey)
                    .filter(Broker::isActive)
                    .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));
        }

        Lead lead = new Lead();
        lead.setBroker(broker);
        lead.setName(request.name().trim());
        lead.setPhone(request.phone().trim());
        lead.setEmail(request.email());
        lead.setStage(LeadStage.NEW);
        lead.setSource(LeadSource.WHATSAPP);
        lead.setNotes(request.message());

        return LeadResponse.from(leadRepository.saveAndFlush(lead));
    }

    @Transactional
    public LeadResponse update(UUID brokerId, UUID leadId, LeadRequest request) {
        Lead lead = leadRepository.findByIdAndBrokerIdIn(leadId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Lead não encontrado"));
        Property property = resolveOwnedProperty(brokerId, request.propertyId());

        lead.setProperty(property);
        if (request.assignedBrokerId() != null) {
            lead.setBroker(teamService.resolveTargetBroker(brokerId, request.assignedBrokerId()));
        }
        lead.setName(request.name().trim());
        lead.setPhone(request.phone());
        lead.setEmail(request.email());
        if (request.stage() != null) {
            lead.setStage(request.stage());
        }
        if (request.source() != null) {
            lead.setSource(request.source());
        }
        lead.setNotes(request.notes());
        lead.setDesiredPurpose(request.desiredPurpose());
        lead.setDesiredType(request.desiredType());
        lead.setMaxBudget(request.maxBudget());
        lead.setDesiredCity(request.desiredCity());
        lead.setMinBedrooms(request.minBedrooms());

        return LeadResponse.from(leadRepository.saveAndFlush(lead));
    }

    @Transactional
    public LeadResponse updateStage(UUID brokerId, UUID leadId, LeadStage stage) {
        Lead lead = leadRepository.findByIdAndBrokerIdIn(leadId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Lead não encontrado"));
        lead.setStage(stage);
        return LeadResponse.from(leadRepository.saveAndFlush(lead));
    }

    @Transactional
    public void delete(UUID brokerId, UUID leadId) {
        Lead lead = leadRepository.findByIdAndBrokerIdIn(leadId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Lead não encontrado"));
        leadRepository.delete(lead);
    }

    @Transactional(readOnly = true)
    public List<LeadInteractionResponse> listInteractions(UUID brokerId, UUID leadId) {
        Lead lead = leadRepository.findByIdAndBrokerIdIn(leadId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Lead não encontrado"));
        return interactionRepository.findAllByLeadIdOrderByCreatedAtDesc(lead.getId())
                .stream()
                .map(LeadInteractionResponse::from)
                .toList();
    }

    @Transactional
    public LeadInteractionResponse addInteraction(UUID brokerId, UUID leadId, LeadInteractionRequest request) {
        Lead lead = leadRepository.findByIdAndBrokerIdIn(leadId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Lead não encontrado"));
        Broker author = brokerRepository.findById(brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Corretor não encontrado"));

        LeadInteraction interaction = new LeadInteraction();
        interaction.setLead(lead);
        interaction.setBroker(author);
        interaction.setType(request.type());
        interaction.setContent(request.content().trim());

        return LeadInteractionResponse.from(interactionRepository.saveAndFlush(interaction));
    }

    @Transactional
    public void deleteInteraction(UUID brokerId, UUID leadId, UUID interactionId) {
        Lead lead = leadRepository.findByIdAndBrokerIdIn(leadId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Lead não encontrado"));
        LeadInteraction interaction = interactionRepository.findByIdAndLeadId(interactionId, lead.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Interação não encontrada"));
        interactionRepository.delete(interaction);
    }

    private Property resolveOwnedProperty(UUID brokerId, UUID propertyId) {
        if (propertyId == null) {
            return null;
        }
        return propertyRepository.findByIdAndBrokerId(propertyId, brokerId)
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));
    }
}
