package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Project;

/**
 * ProjectRepository
 */
@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {
  Optional<Project> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<Project> findAllByIdAndIsDeleted(UUID id, boolean isDeleted, Pageable pageable);

  Page<Project> findAllByIsDeletedOrderByCreatedDateDesc(boolean isDeleted, Pageable pageable);

  Page<Project> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  List<Project> findAllByIsDeleted(boolean isDeleted);

  int countByIsCompleteAndIsDeleted(boolean isComplete, boolean isDeleted);

  int countByStatusAndIsDeleted(String status, boolean isDeleted);
}
