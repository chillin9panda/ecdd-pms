package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Employee;
import dev.chillin9panda.ecdd_pms.model.Team;
import dev.chillin9panda.ecdd_pms.model.TeamMember;

/**
 * TeamMemberRepository
 */
@Repository
public interface TeamMemberRepository extends JpaRepository<TeamMember, UUID> {
  long countByTeamAndIsRemoved(Team team, boolean isRemoved);

  List<TeamMember> findAllByIsLeaderAndIsRemoved(boolean isLeader, boolean isRemoved);

  boolean existsByTeamAndEmployeeAndIsRemoved(Team team, Employee employee, boolean isRemoved);

  Optional<TeamMember> findByIdAndIsRemoved(UUID id, boolean isRemoved);

  Page<TeamMember> findAllById(UUID id, Pageable pageable);
}
