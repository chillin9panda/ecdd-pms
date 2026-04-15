package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.DisabilityTypeRequest;
import dev.chillin9panda.ecdd_pms.response.DisabilityTypeResponse;
import dev.chillin9panda.ecdd_pms.service.DisabilityTypeService;

/**
 * DisabilityTypeController
 */
@RestController
@RequestMapping("/api/DisabilityType")
public class DisabilityTypeController {
  private final DisabilityTypeService disabilityTypeService;

  public DisabilityTypeController(DisabilityTypeService disabilityTypeService) {
    this.disabilityTypeService = disabilityTypeService;
  }

  @PostMapping("/create")
  public Map<String, String> createType(@RequestBody DisabilityTypeRequest.Create request) {
    return disabilityTypeService.createType(request);
  }

  @DeleteMapping("/delete/{disabilityTypeId}")
  public Map<String, String> deleteType(@PathVariable UUID disabilityTypeId) {
    return disabilityTypeService.deleteType(disabilityTypeId);
  }

  @GetMapping("/all")
  public DisabilityTypeResponse.DisabilityTypes getDisabilityTypes(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return disabilityTypeService.getDisabilityTypes(pageable);
  }

  @GetMapping("/minimal")
  public DisabilityTypeResponse.DisabilityTypesMinimal getDisabilityTypes() {
    return disabilityTypeService.getDisabilityTypes();
  }
}
