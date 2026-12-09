package br.com.corretorpro.repository;

import br.com.corretorpro.entity.Property;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PropertyRepository extends JpaRepository<Property, UUID> {

    Page<Property> findAllByBrokerId(UUID brokerId, Pageable pageable);

    /** Always scope lookups by broker so one broker never sees another's data. */
    Optional<Property> findByIdAndBrokerId(UUID id, UUID brokerId);

    boolean existsByBrokerIdAndCode(UUID brokerId, String code);
}
