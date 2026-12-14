package br.com.corretorpro.repository;

import br.com.corretorpro.entity.PropertyKey;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PropertyKeyRepository extends JpaRepository<PropertyKey, UUID> {

    List<PropertyKey> findAllByBrokerIdInOrderByCreatedAtDesc(Collection<UUID> brokerIds);

    Optional<PropertyKey> findByIdAndBrokerIdIn(UUID id, Collection<UUID> brokerIds);
}
