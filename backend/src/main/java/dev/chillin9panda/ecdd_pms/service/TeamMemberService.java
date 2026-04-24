package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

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
import dev.chillin9panda.ecdd_pms.util.StringOperations;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * TeamMemberService
 */
@Service
public class TeamMemberService {
  private final TeamMemberRepository teamMemberRepository;
  private final TeamRepository teamRepository;
  private final SecurityUtil securityUtil;
  private final EmployeeRepository employeeRepository;
  private final StringOperations stringOperations;

  public TeamMemberService(
      TeamMemberRepository teamMemberRepository,
      SecurityUtil securityUtil,
      TeamRepository teamRepository,
      EmployeeRepository employeeRepository,
      StringOperations stringOperations) {
    this.teamMemberRepository = teamMemberRepository;
    this.teamRepository = teamRepository;
    this.securityUtil = securityUtil;
    this.employeeRepository = employeeRepository;
    this.stringOperations = stringOperations;
  }

  @Transactional
  public Map<String, String> assignMembers(TeamMemberRequest.Assign request) {
    var team = teamRepository.findByIdAndIsDeleted(request.teamId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Team not found"));

    List<TeamMember> teamMembers = new ArrayList<>();

    for (var id : request.employeeIds()) {
      var employee = employeeRepository.findByIdAndIsDeleted(id, false)
          .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

      if (teamMemberRepository.existsByTeamAndEmployeeAndIsRemoved(team, employee, false)) {
        throw new DuplicateEntryException("Employee already a member of the team");
      }

      teamMembers.add(
          new TeamMember(
              employee,
              team,
              securityUtil.getLoggedInUser()));

    }

    if (teamMembers.isEmpty()) {
      return Map.of("message", "Nothing to do");
    }

    teamMemberRepository.saveAll(teamMembers);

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

  public Map<String, String> assignLeaders(TeamMemberRequest.AssignLeaders request) {
    List<TeamMember> teamMembers = new ArrayList<>();
    for (var id : request.teamMemberIds()) {
      var member = teamMemberRepository.findByIdAndIsRemoved(id, false)
          .orElseThrow(() -> new EntityNotFoundException("Invalid employee selected"));
      if (member.isLeader()) {
        throw new IllegalStateException("Selected member is already a team leader");
      }
      member.setLeader(true);
    }

    if (!teamMembers.isEmpty() || null != teamMembers) {
      teamMemberRepository.saveAll(teamMembers);
    }

    return Map.of("message", "Team leaders assigned successfully");
  }

  public List<TeamMemberResponse.Members> getMembersByIsLeader(UUID teamId, boolean isLeader) {
    var team = teamRepository.findByIdAndIsDeleted(teamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team not Found"));

    return teamMemberRepository.findAllByTeamAndIsLeaderAndIsRemoved(team, isLeader, false)
        .stream()
        .map(m -> new TeamMemberResponse.Members(
            m.getId(),
            stringOperations.contructNameFromObject(m.getEmployee())))
        .toList();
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
    var members = teamMemberRepository.findAllByTeam_Id(teamId, pageable)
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

  public List<TeamMemberResponse.NonMembers> getNonMembers(UUID teamId) {
    var team = teamRepository.findByIdAndIsDeleted(teamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Invalid team selected"));

    var employees = employeeRepository.findAllByIsDeleted(false);
    var members = teamMemberRepository.findAllByTeamAndIsRemoved(team, false);

    var memberEmployeeIds = members
        .stream()
        .map(m -> m.getEmployee().getId())
        .collect(Collectors.toSet());

    return employees
        .stream()
        .filter(n -> !memberEmployeeIds.contains(n.getId()))
        .map(e -> new TeamMemberResponse.NonMembers(
            e.getId(),
            stringOperations.contructNameFromObject(e)))
        .toList();
  }
}
