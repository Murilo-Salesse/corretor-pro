package br.com.corretorpro.repository;

import br.com.corretorpro.entity.LeadInteraction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LeadInteractionRepository extends JpaRepository<LeadInteraction, UUID> {

    List<LeadInteraction> findAllByLeadIdOrderByCreatedAtDesc(UUID leadId);

    Optional<LeadInteraction> findByIdAndLeadId(UUID id, UUID leadId);
}
