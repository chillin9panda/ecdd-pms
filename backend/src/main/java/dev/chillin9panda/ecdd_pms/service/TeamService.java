package dev.chillin9panda.ecdd_pms.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.Team;
import dev.chillin9panda.ecdd_pms.repository.TeamMemberRepository;
import dev.chillin9panda.ecdd_pms.repository.TeamRepository;
import dev.chillin9panda.ecdd_pms.request.TeamRequest;
import dev.chillin9panda.ecdd_pms.response.TeamResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * TeamService
 */
@Service
public class TeamService {
  private final TeamRepository teamRepository;
  private final SecurityUtil securityUtil;
  private final TeamMemberRepository teamMemberRepository;
  private final AssignedTeamService assignedTeamService;

  public TeamService(
      TeamRepository teamRepository,
      SecurityUtil securityUtil,
      TeamMemberRepository teamMemberRepository,
      AssignedTeamService assignedTeamService) {
    this.teamRepository = teamRepository;
    this.securityUtil = securityUtil;
    this.teamMemberRepository = teamMemberRepository;
    this.assignedTeamService = assignedTeamService;
  }

  public Map<String, String> createTeam(TeamRequest.Create request) {
    if (teamRepository.existsByNameAndIsDeleted(request.name(), false)) {
      throw new DuplicateEntryException("Team already exists");
    }

    teamRepository.save(
        new Team(
            request.name(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Team created successfully");
  }

  public Map<String, String> deleteTeam(UUID teamId) {
    var team = teamRepository.findByIdAndIsDeleted(teamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team not found"));

    team.setDeletedDate(LocalDateTime.now());
    team.setDeleted(true);
    team.setDeletedBy(securityUtil.getLoggedInUser());
    teamRepository.save(team);

    assignedTeamService.onTeamDelete(team);

    return Map.of("message", "Team deletion successfull");
  }

  public TeamResponse.Detail getDetail(UUID teamId) {
    var team = teamRepository.findByIdAndIsDeleted(teamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team not found"));

    var teamLeaders = teamMemberRepository
        .findAllByIsLeaderAndIsRemoved(true, false)
        .stream()
        .map(tl -> Map.of(
            "id", tl.getEmployee().getId().toString(),
            "name", tl.getEmployee().getTitle() + " " +
                tl.getEmployee().getFirstName() + " " +
                tl.getEmployee().getMiddleName() + " " +
                tl.getEmployee().getLastName()))
        .toList();

    return new TeamResponse.Detail(
        team.getId(),
        teamMemberRepository.countByTeamAndIsRemoved(team, false),
        team.getName(),
        team.getCreatedDate(),
        List.of(
            Map.of("id", team.getCreatedBy().getId().toString()),
            Map.of("username", team.getCreatedBy().getUsername())),
        team.isActive(),
        teamLeaders);
  }

  public TeamResponse.Minimals getMinimalList() {
    return new TeamResponse.Minimals(teamRepository.findAllByIsDeleted(false)
        .stream()
        .map(t -> new TeamResponse.Minimal(
            t.getId(),
            t.getName()))
        .toList());
  }

  public TeamResponse.Teams getTeams(Pageable pageable) {
    var teams = teamRepository.findAllByIsDeleted(false, pageable)
        .map(
            t -> new TeamResponse.Team(
                t.getId(),
                t.getName(),
                t.getCreatedDate(),
                t.isActive()));

    return new TeamResponse.Teams(
        teams.getContent(),
        teams.getTotalElements(),
        teams.getTotalPages());
  }

  public long getTotalTeamCount() {
    return teamRepository.countByIsDeleted(false);
  }

  public long getTeamCountByIsActive(boolean isActive) {
    return teamRepository.countByIsActive(isActive);
  }

  public byte[] exportTeamActivity(UUID teamId) throws IOException {

    var team = teamRepository.findByIdAndIsDeleted(teamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team not found"));

    var teamMembers = teamMemberRepository
        .findAllByTeam(team);

    Workbook workbook = new XSSFWorkbook();

    Sheet sheet = workbook.createSheet("Team Activity");

    Row header = sheet.createRow(0);

    header.createCell(0).setCellValue("Member Name");
    header.createCell(1).setCellValue("Active From");
    header.createCell(2).setCellValue("Is Leader");
    header.createCell(3).setCellValue("Is Removed");
    header.createCell(4).setCellValue("Joined Date");

    int rowNum = 1;

    for (var member : teamMembers) {

      Row row = sheet.createRow(rowNum++);

      String fullName = member.getEmployee().getFirstName()
          + " "
          + member.getEmployee().getLastName();

      row.createCell(0).setCellValue(fullName);

      row.createCell(1).setCellValue(
          member.getJoinedDate() != null
              ? member.getJoinedDate().toString()
              : "");

      row.createCell(2).setCellValue(member.isLeader() ? "Yes" : "No");

      row.createCell(3).setCellValue(member.isRemoved() ? "Yes" : "No");

      row.createCell(4).setCellValue(
          member.getJoinedDate() != null
              ? member.getJoinedDate().toString()
              : "");
    }

    for (int i = 0; i < 5; i++) {
      sheet.autoSizeColumn(i);
    }

    ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

    workbook.write(outputStream);

    workbook.close();

    return outputStream.toByteArray();
  }

}
