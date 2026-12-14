package br.com.corretorpro.repository;

import br.com.corretorpro.entity.Lead;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LeadRepository extends JpaRepository<Lead, UUID> {

    List<Lead> findAllByBrokerIdOrderByCreatedAtDesc(UUID brokerId);

    List<Lead> findAllByBrokerIdInOrderByCreatedAtDesc(java.util.Collection<UUID> brokerIds);

    Optional<Lead> findByIdAndBrokerId(UUID id, UUID brokerId);

    Optional<Lead> findByIdAndBrokerIdIn(UUID id, java.util.Collection<UUID> brokerIds);
}
