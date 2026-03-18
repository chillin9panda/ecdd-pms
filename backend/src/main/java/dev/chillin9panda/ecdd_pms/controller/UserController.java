package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.UserRequest;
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

  @PostMapping("/ChangeDefaultPassword")
  public Map<String, String> changeDefaultPassword(@RequestBody UserRequest.ChangePassword request) {
    return userService.changeDefaultPassword(request);
  }

}
