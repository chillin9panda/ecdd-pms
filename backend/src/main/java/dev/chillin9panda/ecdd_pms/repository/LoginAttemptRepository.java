package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.LoginAttempt;
import dev.chillin9panda.ecdd_pms.model.User;

/**
 * LoginAttemptRepository
 */
@Repository
public interface LoginAttemptRepository extends JpaRepository<LoginAttempt, UUID> {
  List<LoginAttempt> findByOrderByAttemptDateDesc(Pageable pageable);

  Page<LoginAttempt> findByUser(User user, Pageable pageable);
}
