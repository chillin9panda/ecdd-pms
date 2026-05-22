package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Beneficiary;
import dev.chillin9panda.ecdd_pms.model.DisabilityType;
import dev.chillin9panda.ecdd_pms.model.Employee;
import dev.chillin9panda.ecdd_pms.model.IndividualDisability;

/**
 * IndividualDisabilityRepository
 */
@Repository
public interface IndividualDisabilityRepository extends JpaRepository<IndividualDisability, UUID> {
  Optional<IndividualDisability> findByIdAndIsDeleted(UUID individualDisabilityId, boolean isDeleted);

  List<IndividualDisability> findAllByBeneficiaryAndIsDeleted(Beneficiary beneficiary, boolean isDeleted);

  List<IndividualDisability> findAllByEmployeeAndIsDeleted(Employee employee, boolean isDeleted);

  Optional<IndividualDisability> findByBeneficiaryAndIsDeleted(Beneficiary beneficiary, boolean isDeleted);

  Optional<IndividualDisability> findByEmployeeAndIsDeleted(Employee employee, boolean isDeleted);

  boolean existsByDisabilityTypeAndEmployeeAndIsDeleted(
      DisabilityType disabilityType, Employee employee, boolean isDeleted);

  boolean existsByDisabilityTypeAndBeneficiaryAndIsDeleted(
      DisabilityType disabilityType, Beneficiary beneficiary, boolean isDeleted);
}
