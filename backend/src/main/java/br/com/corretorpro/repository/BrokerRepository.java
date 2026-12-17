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

    @Query("select b from Broker b where lower(b.slug) = lower(:slug)")
    Optional<Broker> findBySlug(String slug);

    @Query("select count(b) > 0 from Broker b where lower(b.slug) = lower(:slug) and b.id <> :id")
    boolean existsBySlugAndIdNot(String slug, UUID id);

    @Query("select b from Broker b where lower(b.customDomain) = lower(:domain)")
    Optional<Broker> findByCustomDomain(String domain);

    @Query("select count(b) > 0 from Broker b where lower(b.customDomain) = lower(:domain) and b.id <> :id")
    boolean existsByCustomDomainAndIdNot(String domain, UUID id);

    java.util.List<Broker> findAllByAgencyIdOrderByCreatedAtDesc(UUID agencyId);

    Optional<Broker> findByIdAndAgencyId(UUID id, UUID agencyId);

    Optional<Broker> findByAsaasCustomerId(String asaasCustomerId);

    Optional<Broker> findByAsaasSubscriptionId(String asaasSubscriptionId);
}
