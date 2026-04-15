package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.FundSourceRequest;
import dev.chillin9panda.ecdd_pms.response.FundSourceResponse;
import dev.chillin9panda.ecdd_pms.service.FundSourceService;

/**
 * FundSourceController
 */
@RestController
@RequestMapping("/api/FundSource")
public class FundSourceController {
  private final FundSourceService fundSourceService;

  public FundSourceController(FundSourceService fundSourceService) {
    this.fundSourceService = fundSourceService;
  }

  @PostMapping("/create")
  public Map<String, String> addSource(@RequestBody FundSourceRequest.Create request) {
    return fundSourceService.addSource(request);
  }

  @DeleteMapping("/delete/{fundSourceId}")
  public Map<String, String> deleteSource(@PathVariable UUID fundSourceId) {
    return fundSourceService.deleteSource(fundSourceId);
  }

  @PutMapping("/update")
  public Map<String, String> updateSource(@RequestBody FundSourceRequest.Update request) {
    return fundSourceService.updateSource(request);
  }

  @GetMapping("/sources")
  public FundSourceResponse.Sources getFundSources(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return fundSourceService.getFundSources(pageable);
  }

  @GetMapping("/minimal")
  public FundSourceResponse.SourcesMinimal getFundSources() {
    return fundSourceService.getFundSources();
  }

}
