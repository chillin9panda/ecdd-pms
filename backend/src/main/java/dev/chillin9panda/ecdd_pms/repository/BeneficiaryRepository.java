package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Beneficiary;

/**
 * BeneficiaryRepository
 */
@Repository
public interface BeneficiaryRepository extends JpaRepository<Beneficiary, UUID> {
  boolean existsByPhoneNumberAndIsDeleted(String phoneNumber, boolean isDeleted);

  boolean existsByEmailAndIsDeleted(String email, boolean isDeleted);

  Optional<Beneficiary> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<Beneficiary> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  List<Beneficiary> findAllByIsDeleted(boolean isDeleted);

  int countByIsDeleted(boolean isDeleted);
}
