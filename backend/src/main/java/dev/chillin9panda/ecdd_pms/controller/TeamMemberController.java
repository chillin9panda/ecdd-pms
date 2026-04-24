package dev.chillin9panda.ecdd_pms.controller;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.TeamMemberRequest;
import dev.chillin9panda.ecdd_pms.response.TeamMemberResponse;
import dev.chillin9panda.ecdd_pms.service.TeamMemberService;
import jakarta.validation.Valid;

/**
 * TeamMemberController
 */
@RestController
@RequestMapping("/api/TeamMember")
public class TeamMemberController {
  private final TeamMemberService teamMemberService;

  public TeamMemberController(TeamMemberService teamMemberService) {
    this.teamMemberService = teamMemberService;
  }

  @PostMapping("/assign")
  public Map<String, String> assignMembers(@Valid @RequestBody TeamMemberRequest.Assign request) {
    return teamMemberService.assignMembers(request);
  }

  @DeleteMapping("/remove/{teamMemberId}")
  public Map<String, String> remove(@PathVariable UUID teamMemberId) {
    return teamMemberService.remove(teamMemberId);
  }

  @PostMapping("/assign/leaders")
  public Map<String, String> assignLeaders(@RequestBody TeamMemberRequest.AssignLeaders request) {
    return teamMemberService.assignLeaders(request);
  }

  @GetMapping("/{teamId}/{isLeader}")
  public List<TeamMemberResponse.Members> getMembersByIsLeader(
      @PathVariable UUID teamId,
      @PathVariable boolean isLeader) {
    return teamMemberService.getMembersByIsLeader(teamId, isLeader);
  }

  @DeleteMapping("/remove/leader/{teamMemberId}")
  public Map<String, String> removeLeader(@PathVariable UUID teamMemberId) {
    return teamMemberService.removeLeader(teamMemberId);
  }

  @GetMapping("/{teamId}/members")
  public TeamMemberResponse.TeamMembers getMembers(
      @PathVariable UUID teamId,
      @PageableDefault(page = 0, size = 5, sort = "joinedDate") Pageable pageable) {
    return teamMemberService.getMembers(teamId, pageable);
  }

  @GetMapping("/{teamId}/non-members")
  public List<TeamMemberResponse.NonMembers> getNonMembers(@PathVariable UUID teamId) {
    return teamMemberService.getNonMembers(teamId);
  }
}
