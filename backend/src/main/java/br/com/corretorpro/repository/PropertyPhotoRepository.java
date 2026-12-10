package br.com.corretorpro.repository;

import br.com.corretorpro.entity.PropertyPhoto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PropertyPhotoRepository extends JpaRepository<PropertyPhoto, UUID> {

    List<PropertyPhoto> findAllByPropertyIdOrderByPositionAscCreatedAtAsc(UUID propertyId);

    Optional<PropertyPhoto> findByIdAndPropertyId(UUID id, UUID propertyId);

    Optional<PropertyPhoto> findFirstByPropertyIdOrderByCoverDescPositionAscCreatedAtAsc(UUID propertyId);

    long countByPropertyId(UUID propertyId);

    @Modifying
    @Query("update PropertyPhoto p set p.cover = false where p.property.id = :propertyId and p.cover = true")
    void clearCoverByPropertyId(UUID propertyId);
}
