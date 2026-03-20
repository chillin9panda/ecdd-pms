package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.UserRequest;
import dev.chillin9panda.ecdd_pms.response.UserResponse;
import dev.chillin9panda.ecdd_pms.service.UserService;

/**
 * UserController
 */
@RestController
@RequestMapping("/api/user")
public class UserController {
  private final UserService userService;

  public UserController(UserService userService) {
    this.userService = userService;
  }

  @PostMapping("/create/{employeeId}")
  public Map<String, String> createUser(@PathVariable UUID employeeId) {
    return userService.createUser(employeeId);
  }

  @PatchMapping("/ChangeUsername/{userId}")
  public Map<String, String> changeUsername(
      @PathVariable UUID userId,
      @RequestBody UserRequest.ChangeUsername request) {
    return userService.changeUsername(userId, request);
  }

  @PatchMapping("/ChangePassword")
  public Map<String, String> changePassword(@RequestBody UserRequest.ChangePassword request) {
    return userService.changePassword(request);
  }

  @DeleteMapping("/delete/{userId}")
  public Map<String, String> deleteUser(@PathVariable UUID userId) {
    return userService.deleteUserById(userId);
  }

  @PatchMapping("/block")
  public Map<String, String> blockUser(
      @RequestBody UserRequest.Block request,
      @PathVariable UUID userId) {
    return userService.blockUser(request, userId);
  }

  @PatchMapping("/ChangeDefaultPassword")
  public Map<String, String> changeDefaultPassword(@RequestBody UserRequest.ChangePassword request) {
    return userService.changeDefaultPassword(request);
  }

  @PostMapping("/ResetPassword/{userId}")
  public Map<String, String> resetPassword(@PathVariable UUID userId) {
    return userService.resetPassword(userId);
  }

  @GetMapping("/detail/{userId}")
  public UserResponse.Detail getUserDetails(@PathVariable UUID userId) {
    return userService.getUserDetails(userId);
  }

  @GetMapping("/users")
  public UserResponse.GetUsers getUsers(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return userService.getUsers(pageable);
  }
}
