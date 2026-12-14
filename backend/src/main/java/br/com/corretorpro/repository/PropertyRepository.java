package br.com.corretorpro.repository;

import br.com.corretorpro.entity.Property;
import br.com.corretorpro.entity.enums.PropertyStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;
import java.util.UUID;

public interface PropertyRepository extends JpaRepository<Property, UUID>, JpaSpecificationExecutor<Property> {

    Page<Property> findAllByBrokerId(UUID brokerId, Pageable pageable);

    /** Always scope lookups by broker so one broker never sees another's data. */
    Optional<Property> findByIdAndBrokerId(UUID id, UUID brokerId);

    boolean existsByBrokerIdAndCode(UUID brokerId, String code);

    Optional<Property> findByBrokerIdAndCode(UUID brokerId, String code);

    boolean existsByBrokerIdAndCodeAndIdNot(UUID brokerId, String code, UUID id);

    Optional<Property> findByIdAndStatus(UUID id, PropertyStatus status);

    long countByBrokerId(UUID brokerId);

    java.util.List<Property> findAllByBrokerId(UUID brokerId);

    java.util.List<Property> findAllByBrokerIdIn(java.util.Collection<UUID> brokerIds);

    Optional<Property> findByIdAndBrokerIdIn(UUID id, java.util.Collection<UUID> brokerIds);
}
