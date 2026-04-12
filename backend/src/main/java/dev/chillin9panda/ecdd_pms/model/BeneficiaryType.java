package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.TypeBase;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * BeneficiaryType
 */
@Entity
@Table(name = "beneficiary_types")
public class BeneficiaryType extends TypeBase {
  public BeneficiaryType() {
  }

  public BeneficiaryType(String name, String description, User createdBy) {
    this.setName(name);
    this.setDescription(description);
    this.setCreatedBy(createdBy);
  }
}
