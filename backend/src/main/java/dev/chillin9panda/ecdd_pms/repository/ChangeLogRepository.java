package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.ChangeLog;

/**
 * ChangeLogRepository
 */
@Repository
public interface ChangeLogRepository extends JpaRepository<ChangeLog, UUID> {
  Page<ChangeLog> findAllByProjectIsNotNullAndNewTimeIsNotNull(Pageable pageable);

  Page<ChangeLog> findAllByTaskIsNotNullAndNewTimeIsNotNull(Pageable pageable);

  Page<ChangeLog> findAllByProjectIsNotNullAndNewStatusIsNotNull(Pageable pageable);

  Page<ChangeLog> findAllByTaskIsNotNullAndNewStatusIsNotNull(Pageable pageable);

  Page<ChangeLog> findAllByTaskIsNotNullAndNewPriorityIsNotNull(Pageable pageable);
}
