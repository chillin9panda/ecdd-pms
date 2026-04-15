package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.TypeBase;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * DocumentType
 */
@Entity
@Table(name = "document_types")
public class DocumentType extends TypeBase {
}
