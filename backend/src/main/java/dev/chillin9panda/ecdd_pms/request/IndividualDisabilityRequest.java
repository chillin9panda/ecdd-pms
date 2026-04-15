package dev.chillin9panda.ecdd_pms.request;

import java.util.List;

import dev.chillin9panda.ecdd_pms.model.Beneficiary;
import dev.chillin9panda.ecdd_pms.model.DisabilityType;
import dev.chillin9panda.ecdd_pms.model.Employee;

/**
 * IndividualDisability
 */
public class IndividualDisabilityRequest {
  public record Assign(Employee employee, Beneficiary beneficiary, DisabilityType disabilityType,
      List<DisabilityType> disabilityTypes) {
  }
}
