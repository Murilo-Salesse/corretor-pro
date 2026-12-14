package br.com.corretorpro.repository;

import br.com.corretorpro.entity.PropertyProposal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PropertyProposalRepository extends JpaRepository<PropertyProposal, UUID> {

    List<PropertyProposal> findAllByBrokerIdInOrderByCreatedAtDesc(Collection<UUID> brokerIds);

    Optional<PropertyProposal> findByIdAndBrokerIdIn(UUID id, Collection<UUID> brokerIds);
}
