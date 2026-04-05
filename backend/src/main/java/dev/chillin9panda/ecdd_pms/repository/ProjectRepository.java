package dev.chillin9panda.ecdd_pms.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Project;

/**
 * ProjectRepository
 */
@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {
  Optional<Project> findByIdAndIsDeleted(UUID id, boolean isDeleted);
}
