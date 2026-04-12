package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.BeneficiaryType;

/**
 * BeneficiaryTypeRepository
 */
@Repository
public interface BeneficiaryTypeRepository extends JpaRepository<BeneficiaryType, UUID> {
  boolean existsByNameAndIsDeleted(String name, boolean isDeleted);

  Optional<BeneficiaryType> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<BeneficiaryType> findByIsDeleted(boolean isDeleted, Pageable pageable);

  List<BeneficiaryType> findAllByIsDeleted(boolean isDeleted);
}
