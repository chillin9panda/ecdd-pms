package dev.chillin9panda.ecdd_pms.controller;

import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sun.management.OperatingSystemMXBean;

import java.io.File;
import java.lang.management.ManagementFactory;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/metrics")
public class SystemMetricsController {

  private final MeterRegistry meterRegistry;

  public SystemMetricsController(MeterRegistry meterRegistry) {
    this.meterRegistry = meterRegistry;
  }

  @GetMapping("/system-status")
  public Map<String, Object> getSystemMetrics() {
    Map<String, Object> metrics = new HashMap<>();

    // 1. CPU Usage (Returns a value between 0.0 and 1.0)
    double cpuValue = meterRegistry.get("system.cpu.usage").gauge().value();
    metrics.put("cpuUsage", Double.isNaN(cpuValue) ? 0.0 : cpuValue * 100);

    OperatingSystemMXBean osBean = (OperatingSystemMXBean) ManagementFactory.getOperatingSystemMXBean();

    // 2. RAM Memory Breakdown
    long totalPhysicalMemory = osBean.getTotalMemorySize();
    long freePhysicalMemory = osBean.getFreeMemorySize();
    long usedPhysicalMemory = totalPhysicalMemory - freePhysicalMemory;

    double totalRamGb = (double) totalPhysicalMemory / (1024 * 1024 * 1024);
    double usedRamGb = (double) usedPhysicalMemory / (1024 * 1024 * 1024);
    double ramPercentage = ((double) usedPhysicalMemory / totalPhysicalMemory) * 100;

    metrics.put("ramTotal", totalRamGb);
    metrics.put("ramUsed", usedRamGb);
    metrics.put("ramUsagePercentage", ramPercentage);

    // 3. Storage/Disk Metrics
    File root = new File("/");
    long totalSpace = root.getTotalSpace();
    long freeSpace = root.getFreeSpace();
    long usableSpace = totalSpace - freeSpace;

    metrics.put("storageTotal", (double) totalSpace / (1024 * 1024 * 1024)); // GB
    metrics.put("storageUsed", (double) usableSpace / (1024 * 1024 * 1024));
    metrics.put("storageUsagePercentage", ((double) usableSpace / totalSpace) * 100);

    return metrics;
  }
}
