package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.TeamMember;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRepository;
import dev.chillin9panda.ecdd_pms.repository.TeamMemberRepository;
import dev.chillin9panda.ecdd_pms.repository.TeamRepository;
import dev.chillin9panda.ecdd_pms.request.TeamMemberRequest;
import dev.chillin9panda.ecdd_pms.response.TeamMemberResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * TeamMemberService
 */
@Service
public class TeamMemberService {
  private final TeamMemberRepository teamMemberRepository;
  private final TeamRepository teamRepository;
  private final SecurityUtil securityUtil;
  private final EmployeeRepository employeeRepository;

  public TeamMemberService(
      TeamMemberRepository teamMemberRepository,
      SecurityUtil securityUtil,
      TeamRepository teamRepository,
      EmployeeRepository employeeRepository) {
    this.teamMemberRepository = teamMemberRepository;
    this.teamRepository = teamRepository;
    this.securityUtil = securityUtil;
    this.employeeRepository = employeeRepository;
  }

  public Map<String, String> assign(TeamMemberRequest.Assign request) {
    var team = teamRepository.findByIdAndIsDeleted(request.teamId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Team not found"));

    var employee = employeeRepository.findByIdAndIsDeleted(request.employeeId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

    if (teamMemberRepository.existsByTeamAndEmployeeAndIsRemoved(team, employee, false)) {
      throw new DuplicateEntryException("Employee already a member of the team");
    }

    teamMemberRepository.save(
        new TeamMember(
            employee,
            team,
            request.isLeader(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Employee assigned to team successfully");
  }

  public Map<String, String> remove(UUID teamMemberId) {
    var teamMember = teamMemberRepository.findByIdAndIsRemoved(teamMemberId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team member not found"));

    teamMember.setRemoved(true);
    teamMember.setRemovedBy(securityUtil.getLoggedInUser());
    teamMember.setRemovedDate(LocalDateTime.now());
    teamMemberRepository.save(teamMember);

    return Map.of("message", "Team member removed successfully");
  }

  public Map<String, String> assignLeader(UUID teamMemberId) {
    var teamMember = teamMemberRepository.findByIdAndIsRemoved(teamMemberId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team member not found"));

    if (teamMember.isLeader()) {
      throw new IllegalStateException("Selected member is already a team leader");
    }

    teamMember.setLeader(true);
    teamMemberRepository.save(teamMember);

    return Map.of("message", "Team leader assigned successfully");
  }

  public Map<String, String> removeLeader(UUID teamMemberId) {
    var teamMember = teamMemberRepository.findByIdAndIsRemoved(teamMemberId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team member not found"));

    if (!teamMember.isLeader()) {
      throw new IllegalStateException("Selected member is not a team leader");
    }

    teamMember.setLeader(false);
    teamMemberRepository.save(teamMember);

    return Map.of("message", "Team leader assigned successfully");
  }

  public TeamMemberResponse.TeamMembers getMembers(UUID teamId, Pageable pageable) {
    var members = teamMemberRepository.findAllById(teamId, pageable)
        .map(m -> new TeamMemberResponse.TeamMember(
            m.getId(),
            List.of(
                Map.of("id", m.getEmployee().getId().toString()),
                Map.of("name", m.getEmployee().getTitle() + " " +
                    m.getEmployee().getFirstName() + " " +
                    m.getEmployee().getMiddleName() + " " +
                    m.getEmployee().getLastName())),
            List.of(
                Map.of("id", m.getTeam().getId().toString()),
                Map.of("name", m.getTeam().getName())),
            m.isLeader(),
            m.getJoinedDate(),
            m.getRemovedDate()));

    return new TeamMemberResponse.TeamMembers(
        members.getContent(),
        members.getTotalElements(),
        members.getTotalPages());
  }
}
