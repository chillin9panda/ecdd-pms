package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Employee;

/**
 * EmployeeRepository
 */
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, UUID> {
  Optional<Employee> findByIdAndIsDeleted(UUID employeeId, boolean isDeleted);

  List<Employee> findAllByIsDeleted(boolean isDeleted);

  Page<Employee> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  int countByIsDeleted(boolean isDeleted);
}
