package dev.chillin9panda.ecdd_pms.controller;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.TeamRequest;
import dev.chillin9panda.ecdd_pms.response.TeamResponse;
import dev.chillin9panda.ecdd_pms.service.TeamService;

/**
 * TeamController
 */
@RestController
@RequestMapping("/api/team")
public class TeamController {
  private final TeamService teamService;

  public TeamController(TeamService teamService) {
    this.teamService = teamService;
  }

  @PostMapping("/create")
  public Map<String, String> createTeam(@RequestBody TeamRequest.Create request) {
    return teamService.createTeam(request);
  }

  @DeleteMapping("/delete/{teamId}")
  public Map<String, String> deleteTeam(@PathVariable UUID teamId) {
    return teamService.deleteTeam(teamId);
  }

  @GetMapping("/detail/{teamId}")
  public TeamResponse.Detail getDetail(@PathVariable UUID teamId) {
    return teamService.getDetail(teamId);
  }

  @GetMapping("/minimal")
  public TeamResponse.Minimals getMinimalList() {
    return teamService.getMinimalList();
  }

  @GetMapping("/teams")
  public TeamResponse.Teams getTeams(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return teamService.getTeams(pageable);
  }

  @GetMapping("/total-count")
  public long getTotalTeamCount() {
    return teamService.getTotalTeamCount();
  }

  @GetMapping("/count/{status}")
  public long getTeamCountByIsActive(@PathVariable boolean status) {
    return teamService.getTeamCountByIsActive(status);
  }

  @GetMapping("/export-activity/{teamId}")
  public ResponseEntity<byte[]> exportTeamActivity(
      @PathVariable UUID teamId) throws IOException {

    byte[] report = teamService.exportTeamActivity(teamId);

    return ResponseEntity.ok()
        .header(
            HttpHeaders.CONTENT_DISPOSITION,
            "attachment; filename=team-activity-report.xlsx")
        .contentType(
            MediaType.parseMediaType(
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
        .body(report);
  }
}
