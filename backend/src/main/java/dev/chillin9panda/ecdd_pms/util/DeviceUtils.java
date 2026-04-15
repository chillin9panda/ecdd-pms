package dev.chillin9panda.ecdd_pms.util;

import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;

/**
 * DeviceUtils
 */
@Component
public class DeviceUtils {
  public String getClientIpAddress(HttpServletRequest request) {
    String ip = request.getHeader("X-Forwarded-For");
    if (ip != null && !ip.isBlank()) {
      ip = ip.split(",")[0].trim();
    } else {
      ip = request.getHeader("X-Real-IP");
      if (ip == null || ip.isBlank()) {
        ip = request.getRemoteAddr();
      }
    }
    return ip;
  }
}
