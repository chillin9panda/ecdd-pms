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

  /**
   * STAGE 1 & 2: Process System Analysis & Generate Interactive Preview Screen
   * POST /api/reports/financial/preview/{projectId}?format=PDF
   */
  @PostMapping("/budget/preview/{projectId}")
  public ResponseEntity<?> previewFinancialReport(
      @PathVariable UUID projectId,
      @RequestParam String format) {
    try {
      Map<String, Object> previewData = reportService.compileFinancialReportPreview(projectId, format);
      return ResponseEntity.ok(previewData);
    } catch (Exception e) {
      // Prints full trace log output to your terminal window during evaluation
      // defense debugging loops
      e.printStackTrace();
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body("Fiduciary analysis processing runtime exception: " + e.getMessage());
    }
  }

  /**
   * STAGE 3: Compile Document & Execute Binary File Download Stream
   * POST /api/reports/financial/export
   */
  @PostMapping("/budget/export")
  public ResponseEntity<?> exportAndLogFinancialReport(@RequestBody Map<String, String> requestBody) {
    try {
      String projectName = requestBody.get("projectName");
      String contentPreview = requestBody.get("contentPreview");
      String format = requestBody.get("format");

      if (projectName == null || contentPreview == null || format == null) {
        return ResponseEntity.badRequest().body("Missing required compilation parameter payload keys.");
      }

      byte[] fileBytes = reportService.exportAndLogFinancialFile(projectName, contentPreview, format);

      // Dynamically apply Content-Type headers based on the requested binary target
      // template layout
      String contentType = "PDF".equalsIgnoreCase(format)
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

      String cleanFileName = projectName.replaceAll("\\s+", "_") + "_Financial_Statement" +
          ("PDF".equalsIgnoreCase(format) ? ".pdf" : ".xlsx");

      return ResponseEntity.ok()
          .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + cleanFileName + "\"")
          .contentType(MediaType.parseMediaType(contentType))
          .body(fileBytes);

    } catch (Exception e) {
      e.printStackTrace();
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body("Failed to compile target binary download file stream: " + e.getMessage());
    }
  }

  @GetMapping("/list")
  public ResponseEntity<?> listReportsPaginated(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size) {
    return ResponseEntity.ok(reportService.getPaginatedReports(page, size));
  }

  @PostMapping("/approve/{reportId}")
  public ResponseEntity<?> approveProjectReport(@PathVariable UUID reportId) {
    reportService.approveReport(reportId);
    return ResponseEntity.ok(Map.of("success", true, "message", "Report status updated to approved."));
  }

  @GetMapping("/preview/{reportId}")
  public ResponseEntity<?> getReportMetaPreview(@PathVariable UUID reportId) {
    try {
      return ResponseEntity.ok(reportService.getReportPreviewContent(reportId));
    } catch (Exception e) {
      return ResponseEntity.internalServerError().body("Failed to parse file text context: " + e.getMessage());
    }
  }
}
