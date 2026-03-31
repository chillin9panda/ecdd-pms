package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.FundSource;

/**
 * FundSourceRepository
 */
@Repository
public interface FundSourceRepository extends JpaRepository<FundSource, UUID> {
  boolean existsByNameAndPhoneNumber(String name, String phoneNumber);

  Optional<FundSource> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<FundSource> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  List<FundSource> findAllByIsDeleted(boolean isDeleted);

}
