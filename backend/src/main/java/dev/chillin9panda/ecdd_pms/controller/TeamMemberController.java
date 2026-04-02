package dev.chillin9panda.ecdd_pms.controller;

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
  public Map<String, String> assign(@RequestBody TeamMemberRequest.Assign request) {
    return teamMemberService.assign(request);
  }

  @DeleteMapping("/remove/{teamMemberId}")
  public Map<String, String> remove(@PathVariable UUID teamMemberId) {
    return teamMemberService.remove(teamMemberId);
  }

  @PostMapping("/assign/leader/{teamMemberId}")
  public Map<String, String> assignLeader(UUID teamMemberId) {
    return teamMemberService.assignLeader(teamMemberId);
  }

  @DeleteMapping("/assign/leader/{teamMemberId}")
  public Map<String, String> removeLeader(UUID teamMemberId) {
    return teamMemberService.removeLeader(teamMemberId);
  }

  @GetMapping("/{teamId}/members")
  public TeamMemberResponse.TeamMembers getMembers(UUID teamId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return teamMemberService.getMembers(teamId, pageable);
  }
}
