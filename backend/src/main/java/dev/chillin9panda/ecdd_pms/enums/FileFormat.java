package dev.chillin9panda.ecdd_pms.enums;

import java.util.Arrays;

/**
 * FileFormat
 */
public enum FileFormat {
  // --- IMAGES ---
  PNG("image/png", "png"),
  JPG("image/jpeg", "jpg"),
  JPEG("image/jpeg", "jpeg"),
  GIF("image/gif", "gif"),
  WEBP("image/webp", "webp"),
  SVG("image/svg+xml", "svg"),
  HEIC("image/heic", "heic"),

  // --- DOCUMENTS ---
  PDF("application/pdf", "pdf"),
  DOCX("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx"),
  DOC("application/msword", "doc"),
  TXT("text/plain", "txt"),
  RTF("application/rtf", "rtf"),

  // --- DATA & SPREADSHEETS ---
  CSV("text/csv", "csv"),
  XLSX("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx"),
  XLS("application/vnd.ms-excel", "xls"),
  JSON("application/json", "json"),
  XML("application/xml", "xml"),

  // --- PRESENTATIONS ---
  PPTX("application/vnd.openxmlformats-officedocument.presentationml.presentation", "pptx"),
  PPT("application/vnd.ms-powerpoint", "ppt"),

  // --- ARCHIVES ---
  ZIP("application/zip", "zip"),
  RAR("application/x-rar-compressed", "rar"),
  SEVEN_Z("application/x-7z-compressed", "7z"),
  TAR("application/x-tar", "tar"),

  // --- AUDIO & VIDEO ---
  MP3("audio/mpeg", "mp3"),
  WAV("audio/wav", "wav"),
  MP4("video/mp4", "mp4"),
  MOV("video/quicktime", "mov"),

  // --- FALLBACK ---
  UNKNOWN("application/octet-stream", "");

  private final String mimeType;
  private final String extension;

  FileFormat(String mimeType, String extension) {
    this.mimeType = mimeType;
    this.extension = extension;
  }

  public String getMimeType() {
    return mimeType;
  }

  public String getExtension() {
    return extension;
  }

  // --- HELPER METHODS ---
  public boolean isImage() {
    return mimeType.startsWith("image/");
  }

  public boolean isDocument() {
    return mimeType.contains("pdf") || mimeType.contains("word") || mimeType.contains("text");
  }

  public boolean isArchive() {
    return mimeType.contains("zip") || mimeType.contains("compressed") || mimeType.contains("tar");
  }

  /**
   * Finds the FileFormat by a file name or path.
   */
  public static FileFormat fromFilename(String filename) {
    if (filename == null || !filename.contains(".")) {
      return UNKNOWN;
    }
    String ext = filename.substring(filename.lastIndexOf(".") + 1).toLowerCase();
    return fromExtension(ext);
  }

  /**
   * Finds the FileFormat by extension string (e.g., "png").
   */
  public static FileFormat fromExtension(String ext) {
    return Arrays.stream(values())
        .filter(f -> f.extension.equalsIgnoreCase(ext))
        .findFirst()
        .orElse(UNKNOWN);
  }

  /**
   * Finds the FileFormat by MIME type (e.g., "application/pdf").
   */
  public static FileFormat fromMimeType(String mimeType) {
    return Arrays.stream(values())
        .filter(f -> f.mimeType.equalsIgnoreCase(mimeType))
        .findFirst()
        .orElse(UNKNOWN);
  }
}
