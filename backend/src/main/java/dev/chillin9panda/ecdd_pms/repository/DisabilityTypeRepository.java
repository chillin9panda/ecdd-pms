package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.DisabilityType;

/**
 * DisabilityTypeRepository
 */
@Repository
public interface DisabilityTypeRepository extends JpaRepository<DisabilityType, UUID> {
  boolean existsByNameAndIsDeleted(String name, boolean isDeleted);

  Optional<DisabilityType> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<DisabilityType> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  List<DisabilityType> findAllByIsDeleted(boolean isDeleted);

  List<DisabilityType> findAllByIdInAndIsDeleted(List<UUID> ids, boolean isDeleted);
}
