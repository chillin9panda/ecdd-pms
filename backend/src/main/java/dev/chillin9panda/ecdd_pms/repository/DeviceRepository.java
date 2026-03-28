package dev.chillin9panda.ecdd_pms.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Device;

/**
 * DeviceRepository
 */
@Repository
public interface DeviceRepository extends JpaRepository<Device, UUID> {
  boolean existsByDeviceId(String deviceId);

  Optional<Device> findByDeviceId(String deviceId);
}
