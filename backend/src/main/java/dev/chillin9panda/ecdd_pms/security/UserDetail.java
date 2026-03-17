package dev.chillin9panda.ecdd_pms.security;

import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.AssignedRole;
import dev.chillin9panda.ecdd_pms.repository.AssignedRoleRepository;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;

@Service
public class UserDetail implements UserDetailsService {

  private final UserRepository userRepository;
  private final AssignedRoleRepository assignedRoleRepository;

  public UserDetail(
      UserRepository userRepository,
      AssignedRoleRepository assignedRoleRepository) {
    this.userRepository = userRepository;
    this.assignedRoleRepository = assignedRoleRepository;
  }

  @Override
  public UserDetails loadUserByUsername(String username)
      throws UsernameNotFoundException {
    var user = userRepository
        .findByUsernameAndIsDeleted(username, false)
        .orElseThrow(
            () -> new UsernameNotFoundException("Username not found."));

    if (user.isBlocked()) {
      throw new IllegalStateException("User blocked, Contact system admin");
    }

    List<AssignedRole> assignedRoles = assignedRoleRepository
        .findAllByUser_IdAndIsDeleted(user.getId(), false);
    List<GrantedAuthority> authorities = assignedRoles.stream()
        .map(usr -> (GrantedAuthority) new SimpleGrantedAuthority(usr.getRole().getName()))
        .toList();

    return User.builder()
        .username(user.getUsername())
        .password(user.getPassword())
        .authorities(authorities)
        .build();
  }
}
