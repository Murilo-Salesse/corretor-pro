package br.com.corretorpro.service;

import br.com.corretorpro.dto.request.VisitRequest;
import br.com.corretorpro.dto.response.VisitResponse;
import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.Lead;
import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.Visit;
import br.com.corretorpro.entity.enums.VisitStatus;
import br.com.corretorpro.exception.ResourceNotFoundException;
import br.com.corretorpro.repository.BrokerRepository;
import br.com.corretorpro.repository.LeadRepository;
import br.com.corretorpro.repository.PropertyRepository;
import br.com.corretorpro.repository.VisitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class VisitService {

    private final VisitRepository visitRepository;
    private final PropertyRepository propertyRepository;
    private final LeadRepository leadRepository;
    private final BrokerRepository brokerRepository;
    private final TeamService teamService;

    @Transactional(readOnly = true)
    public List<VisitResponse> listByBroker(UUID brokerId) {
        return visitRepository.findAllByBrokerIdInOrderByScheduledAtAsc(teamService.visibleBrokerIds(brokerId))
                .stream()
                .map(VisitResponse::from)
                .toList();
    }

    @Transactional
    public VisitResponse create(UUID brokerId, VisitRequest request) {
        Broker targetBroker = teamService.resolveTargetBroker(brokerId, request.assignedBrokerId());
        List<UUID> visibleIds = teamService.visibleBrokerIds(brokerId);
        Property property = propertyRepository.findByIdAndBrokerIdIn(request.propertyId(), visibleIds)
                .orElseThrow(() -> new ResourceNotFoundException("Imóvel não encontrado"));

        Lead lead = null;
        if (request.leadId() != null) {
            lead = leadRepository.findByIdAndBrokerIdIn(request.leadId(), visibleIds)
                    .orElseThrow(() -> new ResourceNotFoundException("Lead não encontrado"));
        }

        Visit visit = new Visit();
        visit.setBroker(targetBroker);
        visit.setProperty(property);
        visit.setLead(lead);
        visit.setVisitorName(request.visitorName().trim());
        visit.setVisitorPhone(request.visitorPhone());
        visit.setScheduledAt(request.scheduledAt());
        visit.setStatus(VisitStatus.SCHEDULED);
        visit.setNotes(request.notes());

        return VisitResponse.from(visitRepository.saveAndFlush(visit));
    }

    @Transactional
    public VisitResponse updateStatus(UUID brokerId, UUID visitId, VisitStatus status) {
        Visit visit = visitRepository.findByIdAndBrokerIdIn(visitId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Visita não encontrada"));
        visit.setStatus(status);
        return VisitResponse.from(visitRepository.saveAndFlush(visit));
    }

    @Transactional
    public void delete(UUID brokerId, UUID visitId) {
        Visit visit = visitRepository.findByIdAndBrokerIdIn(visitId, teamService.visibleBrokerIds(brokerId))
                .orElseThrow(() -> new ResourceNotFoundException("Visita não encontrada"));
        visitRepository.delete(visit);
    }
}
