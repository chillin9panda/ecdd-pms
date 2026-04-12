package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.Device;
import dev.chillin9panda.ecdd_pms.repository.DeviceRepository;
import dev.chillin9panda.ecdd_pms.request.DeviceRequest;

/**
 * DeviceService
 */
@Service
public class DeviceService {
  private final DeviceRepository deviceRepository;

  public DeviceService(
      DeviceRepository deviceRepository) {
    this.deviceRepository = deviceRepository;
  }

  public void addDevice(DeviceRequest.CreateDevice request) {
    if (deviceRepository.existsByDeviceId(request.deviceId())) {
      return;
    }

    deviceRepository.save(
        new Device(
            request.deviceId(),
            false,
            LocalDateTime.now()));
  }
}
