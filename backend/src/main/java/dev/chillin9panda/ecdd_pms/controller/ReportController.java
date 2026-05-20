package dev.chillin9panda.ecdd_pms.controller;

import dev.chillin9panda.ecdd_pms.service.ReportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

  private final ReportService reportService;

  public ReportController(ReportService reportService) {
    this.reportService = reportService;
  }

  /**
   * Endpoint 1: Compiles the dynamic project database snapshot into a single JSON
   * object
   * and streams a tailored preview template back to the full-page React canvas.
   */
  @PostMapping("/project/preview/{projectId}")
  public ResponseEntity<?> previewProjectPerformanceReport(
      @PathVariable UUID projectId,
      @RequestParam String format) {
    try {
      Map<String, Object> previewData = reportService.compileProjectReportPreview(projectId, format);
      return ResponseEntity.ok(previewData);
    } catch (RuntimeException e) {
      e.printStackTrace();
      return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
    } catch (Exception e) {
      e.printStackTrace();
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body("An unexpected error occurred while processing the project analytics context: " + e.getMessage());
    }
  }

  /**
   * Endpoint 2: Triggered when the user clicks download on the full-page preview
   * canvas.
   * Compiles the binary stream, commits an execution tracking log record to the
   * 'reports' table,
   * and downloads the physical document file.
   */
  @PostMapping("/project/export")
  public ResponseEntity<byte[]> exportAndLogProjectPerformanceReport(@RequestBody Map<String, String> payload) {
    try {
      String projectName = payload.get("projectName");
      String contentPreview = payload.get("contentPreview");
      String format = payload.get("format");

      if (projectName == null || contentPreview == null || format == null) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
      }

      // Compiles physical document array buffers and commits logs directly to your
      // 'reports' model table
      byte[] documentBytes = reportService.exportAndLogReportFile(projectName, contentPreview, format, null);

      // Determine explicit MIME content types and file extensions matching format
      // selections
      boolean isPdf = "PDF".equalsIgnoreCase(format);
      String fileExtension = isPdf ? "pdf" : "xlsx";
      MediaType mediaType = isPdf ? MediaType.APPLICATION_PDF
          : MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

      HttpHeaders headers = new HttpHeaders();
      headers.setContentType(mediaType);
      headers.setContentDispositionFormData("attachment",
          "Project_Performance_Report_" + System.currentTimeMillis() + "." + fileExtension);
      headers.setCacheControl("must-revalidate, post-check=0, pre-check=0");

      return new ResponseEntity<>(documentBytes, headers, HttpStatus.OK);
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
    }
  }
}
