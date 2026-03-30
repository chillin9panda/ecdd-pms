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

import dev.chillin9panda.ecdd_pms.request.BeneficiaryTypeRequest;
import dev.chillin9panda.ecdd_pms.response.BeneficiaryTypeResponse;
import dev.chillin9panda.ecdd_pms.service.BeneficiaryTypeService;

/**
 * BeneficiaryTypeController
 */
@RestController
@RequestMapping("/api/BeneficiaryType")
public class BeneficiaryTypeController {
  private final BeneficiaryTypeService beneficiaryTypeService;

  public BeneficiaryTypeController(BeneficiaryTypeService beneficiaryTypeService) {
    this.beneficiaryTypeService = beneficiaryTypeService;
  }

  @PostMapping("/create")
  public Map<String, String> createType(@RequestBody BeneficiaryTypeRequest.Create request) {
    return beneficiaryTypeService.createType(request);
  }

  @DeleteMapping("/deleted/{beneficiaryTypeId}")
  public Map<String, String> deleteType(@PathVariable UUID beneficiaryTypeId) {
    return beneficiaryTypeService.deleteType(beneficiaryTypeId);
  }

  @GetMapping("/all")
  public BeneficiaryTypeResponse.BeneficiaryTypes getBeneficiaryTypes(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return beneficiaryTypeService.getBeneficiaryTypes(pageable);
  }

  @GetMapping("/minimal")
  public BeneficiaryTypeResponse.BeneficiaryTypesMinimal getBeneficiaryTypes() {
    return beneficiaryTypeService.getBeneficiaryTypes();
  }

}
