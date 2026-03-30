package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Currency;

/**
 * CurrencyRepository
 */
@Repository
public interface CurrencyRepository extends JpaRepository<Currency, UUID> {
  boolean existsByNameOrCode(String name, String code);
}
