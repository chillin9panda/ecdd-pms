package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.ProjectType;

/**
 * ProjectTypeRepository
 */
@Repository
public interface ProjectTypeRepository extends JpaRepository<ProjectType, UUID> {
  boolean existsByNameAndIsDeleted(String name, boolean isDeleted);

  Optional<ProjectType> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<ProjectType> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  List<ProjectType> findAllByIsDeleted(boolean isDeleted);
}
