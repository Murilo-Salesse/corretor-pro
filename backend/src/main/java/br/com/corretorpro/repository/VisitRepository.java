package br.com.corretorpro.repository;

import br.com.corretorpro.entity.Visit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VisitRepository extends JpaRepository<Visit, UUID> {

    List<Visit> findAllByBrokerIdOrderByScheduledAtAsc(UUID brokerId);

    Optional<Visit> findByIdAndBrokerId(UUID id, UUID brokerId);
}
