package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.TypeBase;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * DisabilityType
 */
@Entity
@Table(name = "disability_types")
public class DisabilityType extends TypeBase {
  public DisabilityType() {
  }

  public DisabilityType(String name, String description, User createdBy) {
    this.setName(name);
    this.setDescription(description);
    this.setCreatedBy(createdBy);
  }
}
