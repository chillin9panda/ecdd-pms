package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.TypeBase;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * ProjectType
 */
@Entity
@Table(name = "project_types")
public class ProjectType extends TypeBase {

  public ProjectType() {
  }

  public ProjectType(String name, String description, User createdBy) {
    this.setName(name);
    this.setDescription(description);
    this.setCreatedBy(createdBy);
  }
}
