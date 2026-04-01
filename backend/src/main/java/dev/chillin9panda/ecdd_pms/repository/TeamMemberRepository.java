package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Team;
import dev.chillin9panda.ecdd_pms.model.TeamMember;

/**
 * TeamMemberRepository
 */
@Repository
public interface TeamMemberRepository extends JpaRepository<TeamMember, UUID> {
  long countByTeamAndIsRemoved(Team team, boolean isRemoved);

  List<TeamMember> findAllByIsLeaderAndIsRemoved(boolean isLeader, boolean isRemoved);

  List<TeamMember> findAllByIsRemoved(boolean isRemoved);
}
