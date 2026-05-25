package dev.chillin9panda.ecdd_pms.service;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.tika.Tika;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.Report;
import dev.chillin9panda.ecdd_pms.repository.AssignedTeamRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectBeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectBudgetEntryRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.ReportRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.response.ReportResponse;

/**
 * ReportService
 */
@Service
public class ReportService {
  @Value("${report.storage.path:/var/pms/reports/}")
  private String storagePath;

  private final ReportRepository reportRepository;
  private final ChatModel chatModel;
  private final ProjectRepository projectRepository;
  private final ProjectBeneficiaryRepository projectBeneficiaryRepository;
  private final ProjectBudgetEntryRepository projectBudgetEntryRepsitory;
  private final TaskRepository taskRepository;
  private final AssignedTeamRepository assignedTeamRepository;
  private final ProjectBudgetEntryRepository projectBudgetEntryRepository;

  public ReportService(
      ReportRepository reportRepository,
      ChatModel chatModel,
      ProjectRepository projectRepository,
      ProjectBeneficiaryRepository projectBeneficiaryRepository,
      ProjectBudgetEntryRepository projectBudgetEntryRepsitory,
      TaskRepository taskRepository,
      AssignedTeamRepository assignedTeamRepository, ProjectBudgetEntryRepository projectBudgetEntryRepository) {
    this.reportRepository = reportRepository;
    this.chatModel = chatModel;
    this.projectRepository = projectRepository;
    this.projectBeneficiaryRepository = projectBeneficiaryRepository;
    this.projectBudgetEntryRepsitory = projectBudgetEntryRepsitory;
    this.taskRepository = taskRepository;
    this.assignedTeamRepository = assignedTeamRepository;
    this.projectBudgetEntryRepository = projectBudgetEntryRepository;
  }

  public Map<String, Object> compileProjectReportPreview(UUID projectId, String format) {
    var project = projectRepository.findById(projectId)
        .orElseThrow(() -> new RuntimeException("Project instance not found"));

    var projectBeneficiaries = projectBeneficiaryRepository.findAllByProject(project);
    var projectBudgetEntry = projectBudgetEntryRepsitory.findAllByProjectAndIsDeleted(project, false);
    var tasks = taskRepository.findAllByProjectAndIsDeleted(project, false);
    var assignedTeams = assignedTeamRepository.findAllByProject(project);

    String projectJsonContext = "";
    String projectBeneficiaryJsonContext = "";
    String projectBudgetEntryJsonContext = "";
    String tasksJsonContext = "";
    String assignedTeamsJsonContext = "";
    try {
      ObjectMapper mapper = new ObjectMapper();
      mapper.configure(SerializationFeature.FAIL_ON_EMPTY_BEANS, false);
      mapper.registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());
      mapper.disable(com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

      projectJsonContext = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(project);
      projectBeneficiaryJsonContext = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(projectBeneficiaries);
      projectBudgetEntryJsonContext = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(projectBudgetEntry);
      tasksJsonContext = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(tasks);
      assignedTeamsJsonContext = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(assignedTeams);

    } catch (Exception e) {
      e.printStackTrace();
      projectJsonContext = "{ \"error\": \"Failed to serialize project model directly: " + e.getMessage() + "\" }";
      projectBeneficiaryJsonContext = "{ \"error\": \"Failed to serialize project beneficiary model directly: "
          + e.getMessage() + "\" }";
      projectBudgetEntryJsonContext = "{ \"error\": \"Failed to serialize project budget model directly: "
          + e.getMessage() + "\" }";
      tasksJsonContext = "{ \"error\": \"Failed to serialize tasks model directly: " + e.getMessage() + "\" }";
      assignedTeamsJsonContext = "{ \"error\": \"Failed to serialize assigned team model directly: " + e.getMessage()
          + "\" }";
    }

    String prompt = "You are an expert Monitoring and Evaluation AI module tracking system state metrics for an NGO dashboard.\n"
        +
        "Analyze the following clean database snapshot mapping for this project instance:\n" +
        "```json\n" +
        projectJsonContext +
        projectBeneficiaryJsonContext +
        projectBudgetEntryJsonContext +
        tasksJsonContext +
        assignedTeamsJsonContext +

        "\n```\n\n";

    if ("PDF".equalsIgnoreCase(format)) {
      prompt += "Task: Generate an expansive, executive-level professional status narrative report based on the provided dataset.\n"
          +
          "CRITICAL INSTRUCTIONS:\n" +
          "1. Output exactly 4 comprehensive, well-structured prose paragraphs detailing: Project Background & Context, Task Implementation Performance, Financial Budget Utilization, and Operational Bottlenecks/Constraints.\n"
          +
          "2. Do NOT use database technical attribute names or code styles (e.g., do NOT write 'startDate is null' or 'tasks size'). Rephrase into professional business English (e.g., write 'The project initiation phase remains unrecorded' or 'The active task completion rate is currently trailing planned metrics').\n"
          +
          "3. Do NOT include markdown styling symbols, asterisks, hashes, backticks, or lists (no *, **, ***, #, or `). Output raw, clean, narrative paragraph text ready for document printing.";
    } else {
      prompt += "Task: Generate a data metrics summary matrix structured strictly as a standard Markdown table layout.\n"
          +
          "CRITICAL INSTRUCTIONS:\n" +
          "1. Use EXACTLY these headers: | Category | Performance Target | Current Metric | Variance Status | Audit Remarks |\n"
          +
          "2. Fill the table with clear rows summarizing the tracking parameters (Overview, Tasks, Budget, Teams, Beneficiaries).\n"
          +
          "3. Keep each cell short, concise, and on a SINGLE LINE. Do NOT use multi-line text, line breaks (\\n), html tags (<br>), bold tags, or inline code backticks inside cells. Every cell value must be flat, unstyled numeric or text data so a basic system parser can separate columns using the pipe (|) character cleanly.";
    }

    String aiResponse = chatModel.call(prompt);

    // Structure response payload for React
    Map<String, Object> responseMap = new HashMap<>();
    responseMap.put("reportId", "REP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
    responseMap.put("projectName", project.getName());
    responseMap.put("compiledAt", LocalDateTime.now().toString());
    responseMap.put("exportFormat", format);
    responseMap.put("contentPreview", aiResponse);

    return responseMap;
  }

  public byte[] exportAndLogReportFile(String projectName, String contentPreview, String format, Object userContext)
      throws Exception {
    byte[] fileBytes;
    String extension = "PDF".equalsIgnoreCase(format) ? ".pdf" : ".xlsx";
    String fileName = "GeneratedReport_" + System.currentTimeMillis() + extension;

    // Ensure parent tracking directories are initialized safely
    File directory = new File(storagePath);
    if (!directory.exists()) {
      directory.mkdirs();
    }

    String finalDestinationPath = storagePath + fileName;

    // Process binary buffers
    if ("PDF".equalsIgnoreCase(format)) {
      fileBytes = generateProjectPdfBinary(projectName, contentPreview);
    } else {
      fileBytes = generateExcelBinary(contentPreview);
    }

    // Write the compiled presentation document down to storage layout structures
    try (FileOutputStream fos = new FileOutputStream(finalDestinationPath)) {
      fos.write(fileBytes);
    }

    // Save persistent log parameters straight to your target JPA table entity map
    // layout
    Report reportLog = new Report();
    reportLog.setName(projectName);
    reportLog.setRemark("AI Compiled performance data template summary");
    reportLog.setFromDate(LocalDate.now().minusWeeks(2));
    reportLog.setToDate(LocalDate.now());
    reportLog.setReportType(format);
    reportLog.setFilePath(finalDestinationPath);
    reportLog.setStatus(Report.Status.Success);
    reportLog.setApproved(false); // Default logic fallback alignment

    reportRepository.save(reportLog);

    return fileBytes;
  }

  private byte[] generateProjectPdfBinary(String title, String text) throws IOException {
    try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
      Document document = new Document();
      PdfWriter.getInstance(document, baos);
      document.open();
      document.add(new Paragraph("PROJECT ACCOUNTABILITY REPORT: " + title.toUpperCase()));
      document.add(new Paragraph("Compiled: " + LocalDateTime.now()));
      document.add(new Paragraph("\n"));
      document.add(new Paragraph(text));
      document.close();
      return baos.toByteArray();
    }
  }

  private byte[] generateExcelBinary(String markdownTableData) throws IOException {
    try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
      Sheet sheet = workbook.createSheet("System Metrics Grid");
      String[] rows = markdownTableData.split("\n");
      int rowIndex = 0;

      for (String rowText : rows) {
        if (rowText.contains("|") && !rowText.contains("---")) {
          Row excelRow = sheet.createRow(rowIndex++);
          String[] cells = rowText.split("\\|");
          int colIndex = 0;
          for (String cellValue : cells) {
            String cleanVal = cellValue.trim();
            if (!cleanVal.isEmpty()) {
              excelRow.createCell(colIndex++).setCellValue(cleanVal);
            }
          }
        }
      }
      workbook.write(baos);
      return baos.toByteArray();
    }
  }

  public Map<String, Object> compileFinancialReportPreview(UUID projectId, String format) {
    var project = projectRepository.findById(projectId)
        .orElseThrow(() -> new RuntimeException("Project context instance not found."));

    var budgetEntries = projectBudgetEntryRepository.findAllByProjectAndIsDeleted(project, false);

    String financialJsonContext = "";
    String allFinancialJsonContext = "";
    try {
      ObjectMapper mapper = new ObjectMapper();
      mapper.registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());
      mapper.disable(com.fasterxml.jackson.databind.SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

      // Defensive architectural flat mapping to isolate values from Hibernate cycles
      Map<String, Object> accountingData = new HashMap<>();
      accountingData.put("projectName", project.getName());

      List<Map<String, Object>> entriesList = new ArrayList<>();
      var totalAdditions = BigDecimal.ZERO;
      var totalDeductions = BigDecimal.ZERO;
      var totalReturned = BigDecimal.ZERO;

      for (var entry : budgetEntries) {
        if (entry == null)
          continue;
        Map<String, Object> em = new HashMap<>();
        em.put("amount", entry.getAmount());
        em.put("type", entry.getEntryType());
        em.put("description", entry.getReason() != null ? entry.getReason() : "Unspecified Transaction");
        em.put("date", entry.getCreatedDate() != null ? entry.getCreatedDate().toString() : LocalDate.now().toString());
        entriesList.add(em);

        if (entry.getEntryType().equals(BudgetEntryType.Addition)) {
          totalAdditions.add(entry.getAmount());
        } else if (entry.getEntryType().equals(BudgetEntryType.Deduction)) {
          totalDeductions.add(entry.getAmount());
        } else if (entry.getEntryType().equals(BudgetEntryType.RETURN_TO_ORIGIN)) {
          totalReturned.add(entry.getAmount());
        }
      }

      accountingData.put("transactions", entriesList);
      accountingData.put("summaryMetrics", Map.of(
          "totalFundingAllocated", totalAdditions,
          "totalExpenditureToDate", totalDeductions,
          "totalReturned", totalReturned,
          "netLiquidBalance", (totalAdditions.subtract(totalDeductions.add(totalReturned)))));

      financialJsonContext = mapper.writeValueAsString(accountingData);
      allFinancialJsonContext = mapper.writeValueAsString(budgetEntries);
    } catch (Exception e) {
      e.printStackTrace();
      financialJsonContext = "{\"error\": \"Financial mapping failure: " + e.getMessage() + "\"}";
      allFinancialJsonContext = "{\"error\": \"over all Financial mapping failed: " + e.getMessage() + "\"}";
    }

    // --- SPECIFIC FINANCE MANAGER PROMPT ---
    String prompt = "You are an expert Chief Financial Officer and NGO Auditor tracking fiduciary accounts.\n" +
        "Analyze this project fiscal dataset snapshot:\n" +
        "```json\n" +
        financialJsonContext +
        allFinancialJsonContext +
        "\n```\n\n";

    if ("PDF".equalsIgnoreCase(format)) {
      prompt += "Task: Generate an Executive Fiscal Summary Narrative Report.\n" +
          "CRITICAL INSTRUCTIONS:\n" +
          "1. Output exactly 4 long, formal paragraphs: Paragraph 1: Fiscal Summary & Liquidity Position, Paragraph 2: Expense Distribution Breakdown by functional categories, Paragraph 3: Burn Rate and Run-rate Forecasting based on remaining allocations, Paragraph 4: Fiduciary Compliance & Internal Auditing Recommendations.\n"
          +
          "2. Avoid database column technical names. Rephrase strings into professional accounting prose.\n" +
          "3. Do NOT include markdown bold layout tags (`**`), titles, headings, or lists. Provide plain narrative paragraphs.";
    } else {
      prompt += "Task: Generate a multi-sheet tracking table layout separated cleanly by markdown dividers.\n" +
          "CRITICAL INSTRUCTIONS:\n" +
          "1. Generate exactly two distinct markdown tables separated explicitly by the text delimiter '===NEXT_SHEET==='.\n"
          +
          "2. Table 1 (Sheet: Cash Flow Ledger): Must track transaction flow details. Headers: | Date | Description | Category | Transaction Type | Amount |\n"
          +
          "3. Table 2 (Sheet: Forecast Model): Must track categorical breakdown allocations and future burn projections. Headers: | Category | Total Allocated | Expended to Date | Current Balance | Variance Scaling | Forecast Flag |\n"
          +
          "4. Keep cell values on a single flat line. Do not use lines, asterisks, or nested formatting symbols inside rows.";
    }

    String aiResponse = chatModel.call(prompt);

    Map<String, Object> responseMap = new HashMap<>();
    responseMap.put("reportId", "FIN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
    responseMap.put("projectName", project.getName());
    responseMap.put("compiledAt", LocalDateTime.now().toString());
    responseMap.put("exportFormat", format);
    responseMap.put("contentPreview", aiResponse);

    return responseMap;
  }

  public byte[] exportAndLogFinancialFile(String projectName, String contentPreview, String format) throws Exception {
    byte[] fileBytes;
    String extension = "PDF".equalsIgnoreCase(format) ? ".pdf" : ".xlsx";
    String fileName = "FinancialReport_" + System.currentTimeMillis() + extension;

    File directory = new File(storagePath);
    if (!directory.exists())
      directory.mkdirs();
    String finalDestinationPath = storagePath + fileName;

    if ("PDF".equalsIgnoreCase(format)) {
      // Reuses your existing project PDF binary compilation engine
      fileBytes = generateBudgetPdfBinary(projectName, contentPreview);
    } else {
      fileBytes = generateMultiSheetExcelBinary(contentPreview);
    }

    try (FileOutputStream fos = new FileOutputStream(finalDestinationPath)) {
      fos.write(fileBytes);
    }

    // Persistent database indexing audit trail insertion
    Report reportLog = new Report();
    reportLog.setName(projectName + " Financial Statement");
    reportLog.setRemark("AI Generated Financial breakdown model and burn rate forecasting tracker");
    reportLog.setFromDate(LocalDate.now().minusMonths(1));
    reportLog.setToDate(LocalDate.now());
    reportLog.setReportType("FINANCIAL_" + format);
    reportLog.setFilePath(finalDestinationPath);
    reportLog.setStatus(Report.Status.Success);
    reportLog.setApproved(false);

    reportRepository.save(reportLog);
    return fileBytes;
  }

  private byte[] generateBudgetPdfBinary(String title, String text) throws Exception {
    try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
      com.lowagie.text.Document document = new com.lowagie.text.Document();
      com.lowagie.text.pdf.PdfWriter.getInstance(document, baos);
      document.open();
      document.add(new com.lowagie.text.Paragraph("NGO FIDUCIARY COMPLIANCE REPORT: " + title.toUpperCase()));
      document.add(new com.lowagie.text.Paragraph("Generated: " + LocalDateTime.now()));
      document.add(new com.lowagie.text.Paragraph("\n"));
      document.add(new com.lowagie.text.Paragraph(text));
      document.close();
      return baos.toByteArray();
    }
  }

  private byte[] generateMultiSheetExcelBinary(String markdownSheetsData) throws IOException {
    try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
      // Split incoming text content context based on our custom structural sheet
      // delimiter
      String[] sheetContexts = markdownSheetsData.split("===NEXT_SHEET===");

      String[] sheetNames = { "Cash Flow Ledger", "Forecast Model" };

      for (int s = 0; s < sheetContexts.length && s < sheetNames.length; s++) {
        Sheet sheet = workbook.createSheet(sheetNames[s]);
        String[] rows = sheetContexts[s].split("\n");
        int rowIndex = 0;

        for (String rowText : rows) {
          if (rowText.contains("|") && !rowText.contains("---")) {
            Row excelRow = sheet.createRow(rowIndex++);
            String[] cells = rowText.split("\\|");
            int colIndex = 0;
            for (String cellValue : cells) {
              String cleanVal = cellValue.trim();
              if (!cleanVal.isEmpty() || cellValue.equals(" ")) {
                excelRow.createCell(colIndex++).setCellValue(cleanVal);
              }
            }
          }
        }
      }
      workbook.write(baos);
      return baos.toByteArray();
    }
  }

  public ReportResponse.Reports getPaginatedReports(int page, int size) {
    Page<Report> reportPage = reportRepository.findAll(
        PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id")) // Fallback to id or change to createdDate if
                                                                       // available
    );

    List<ReportResponse.Report> mappedReports = reportPage.getContent()
        .stream()
        .map(r -> {
          String baseName = "Untitled_Report";
          String fileType = "UNKNOWN";

          if (r.getFilePath() != null) {
            String fileNameWithExt = Paths.get(r.getFilePath()).getFileName().toString();
            int dotIdx = fileNameWithExt.lastIndexOf('.');
            if (dotIdx > 0) {
              baseName = fileNameWithExt.substring(0, dotIdx);
              String ext = fileNameWithExt.substring(dotIdx + 1).toLowerCase();
              fileType = ext.equals("pdf") ? "PDF" : "Spreadsheet";
            } else {
              baseName = fileNameWithExt;
            }
          }

          // Mocking createdDate if your entity lacks it, otherwise use r.getCreatedDate()
          LocalDateTime createdTime = LocalDateTime.now();

          return new ReportResponse.Report(
              r.getId(),
              baseName,
              createdTime,
              r.isApproved() ? true : false,
              fileType);
        }).collect(Collectors.toList());

    return new ReportResponse.Reports(mappedReports, reportPage.getTotalElements(), reportPage.getTotalPages());
  }

  public boolean approveReport(UUID reportId) {
    var report = reportRepository.findById(reportId)
        .orElseThrow(() -> new RuntimeException("Target report tracking instance not found."));
    report.setApproved(true);
    reportRepository.save(report);
    return true;
  }

  public Map<String, Object> getReportPreviewContent(UUID reportId) throws Exception {
    var report = reportRepository.findById(reportId)
        .orElseThrow(() -> new RuntimeException("Target report tracking instance not found."));

    String content = "Empty file context or unreadable format binary layout.";
    String ext = "PDF";

    if (report.getFilePath() != null) {
      File file = new File(report.getFilePath());
      int dotIdx = report.getFilePath().lastIndexOf('.');
      ext = dotIdx > 0 ? report.getFilePath().substring(dotIdx + 1).toUpperCase() : "PDF";

      if (!file.exists() || !file.canRead()) {
        content = "ERROR: Physical report document file was not found at path: " + report.getFilePath();
      } else {
        // --- SCENARIO A: IT IS A REAL PHYSICAL PDF FILE ---
        if ("PDF".equalsIgnoreCase(ext)) {
          try {
            Tika tika = new Tika();
            // Dynamically extracts the actual text paragraphs straight out of the binary
            // PDF disk file!
            content = tika.parseToString(file);
          } catch (Exception e) {
            // Failover fallback straight to your database text backup remark if extraction
            // hits an index block
            content = (report.getRemark() != null) ? report.getRemark()
                : "Failed extracting raw PDF string streams: " + e.getMessage();
          }
        }
        // --- SCENARIO B: IT IS A REAL PHYSICAL EXCEL SPREADSHEET ---
        else if ("XLSX".equalsIgnoreCase(ext) || "XLS".equalsIgnoreCase(ext)) {
          try (FileInputStream fis = new FileInputStream(file);
              Workbook workbook = WorkbookFactory.create(fis)) {

            StringBuilder spreadsheetMarkdownBuilder = new StringBuilder();

            // Loop through all sheets inside the physical file (e.g., Ledger, Forecasts)
            for (int i = 0; i < workbook.getNumberOfSheets(); i++) {
              Sheet sheet = workbook.getSheetAt(i);
              if (i > 0) {
                // Inject our custom structural front-end delimiter to keep tabs working
                // cleanly!
                spreadsheetMarkdownBuilder.append("\n===NEXT_SHEET===\n");
              }

              for (Row row : sheet) {
                spreadsheetMarkdownBuilder.append("|");
                for (int c = 0; c < row.getLastCellNum(); c++) {
                  Cell cell = row.getCell(c, Row.MissingCellPolicy.CREATE_NULL_AS_BLANK);
                  String cellValue = "";

                  switch (cell.getCellType()) {
                    case STRING -> cellValue = cell.getStringCellValue();
                    case NUMERIC -> cellValue = String.valueOf(cell.getNumericCellValue());
                    case BOOLEAN -> cellValue = String.valueOf(cell.getBooleanCellValue());
                    case FORMULA -> cellValue = cell.getCellFormula();
                    default -> cellValue = " ";
                  }
                  spreadsheetMarkdownBuilder.append(" ").append(cellValue.trim()).append(" |");
                }
                spreadsheetMarkdownBuilder.append("\n");
              }
            }
            content = spreadsheetMarkdownBuilder.toString();
          } catch (Exception e) {
            content = (report.getRemark() != null) ? report.getRemark()
                : "Failed parsing workbook spreadsheets context: " + e.getMessage();
          }
        }
      }
    }

    Map<String, Object> previewMap = new HashMap<>();
    previewMap.put("reportId", report.getId().toString().substring(0, 8).toUpperCase());
    previewMap.put("projectName", report.getName());
    previewMap.put("compiledAt", LocalDateTime.now().toString());
    previewMap.put("exportFormat", "PDF".equalsIgnoreCase(ext) ? "PDF" : "Spreadsheet");
    previewMap.put("contentPreview", content);
    previewMap.put("isApproved", report.isApproved() ? true : false);

    return previewMap;
  }
}
