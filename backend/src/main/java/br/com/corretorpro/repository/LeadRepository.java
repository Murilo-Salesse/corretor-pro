package br.com.corretorpro.repository;

import br.com.corretorpro.entity.Lead;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LeadRepository extends JpaRepository<Lead, UUID> {

    List<Lead> findAllByBrokerIdOrderByCreatedAtDesc(UUID brokerId);

    Optional<Lead> findByIdAndBrokerId(UUID id, UUID brokerId);
}
