package br.com.corretorpro.repository;

import br.com.corretorpro.entity.Broker;
import br.com.corretorpro.entity.enums.BrokerRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.UUID;

public interface BrokerRepository extends JpaRepository<Broker, UUID> {

    @Query("select b from Broker b where lower(b.email) = lower(:email)")
    Optional<Broker> findByEmail(String email);

    @Query("select count(b) > 0 from Broker b where lower(b.email) = lower(:email)")
    boolean existsByEmail(String email);

    boolean existsByRole(BrokerRole role);
}
