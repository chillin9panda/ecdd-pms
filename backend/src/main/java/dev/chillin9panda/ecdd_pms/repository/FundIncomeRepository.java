package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.FundIncome;

/**
 * FundIncomeRepository
 */
@Repository
public interface FundIncomeRepository extends JpaRepository<FundIncome, UUID> {
  Optional<FundIncome> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<FundIncome> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  Page<FundIncome> findAllByIsDeletedAndIsRefunded(boolean isDeleted, boolean isRefunded, Pageable pageable);

  List<FundIncome> findAllByIsDeleted(boolean isDeleted);

  List<FundIncome> findAllByIsDeletedAndIsRefunded(boolean isDeleted, boolean isRefunded);
}
