package dev.chillin9panda.ecdd_pms.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;

import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import dev.chillin9panda.ecdd_pms.model.Report;
import dev.chillin9panda.ecdd_pms.repository.AssignedTeamRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectBeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectBudgetEntryRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.ReportRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;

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

  public ReportService(
      ReportRepository reportRepository,
      ChatModel chatModel,
      ProjectRepository projectRepository,
      ProjectBeneficiaryRepository projectBeneficiaryRepository,
      ProjectBudgetEntryRepository projectBudgetEntryRepsitory,
      TaskRepository taskRepository,
      AssignedTeamRepository assignedTeamRepository) {
    this.reportRepository = reportRepository;
    this.chatModel = chatModel;
    this.projectRepository = projectRepository;
    this.projectBeneficiaryRepository = projectBeneficiaryRepository;
    this.projectBudgetEntryRepsitory = projectBudgetEntryRepsitory;
    this.taskRepository = taskRepository;
    this.assignedTeamRepository = assignedTeamRepository;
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
      fileBytes = generatePdfBinary(projectName, contentPreview);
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

  private byte[] generatePdfBinary(String title, String text) throws IOException {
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
}
