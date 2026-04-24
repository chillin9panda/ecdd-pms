package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Team;

/**
 * TeamRepository
 */
@Repository
public interface TeamRepository extends JpaRepository<Team, UUID> {
  boolean existsByNameAndIsDeleted(String name, boolean isDeleted);

  Optional<Team> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  List<Team> findAllByIsDeleted(boolean isDeleted);

  Page<Team> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  long countByIsDeleted(boolean isDeleted);

  long countByIsActive(boolean active);
}
