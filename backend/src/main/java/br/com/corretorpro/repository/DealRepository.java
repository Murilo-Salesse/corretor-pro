package br.com.corretorpro.repository;

import br.com.corretorpro.entity.Deal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DealRepository extends JpaRepository<Deal, UUID> {

    List<Deal> findAllByBrokerIdOrderByClosedAtDescCreatedAtDesc(UUID brokerId);

    Optional<Deal> findByIdAndBrokerId(UUID id, UUID brokerId);
}
