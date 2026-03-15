package dev.chillin9panda.ecdd_pms.enums;

import java.time.LocalDateTime;
import java.util.UUID;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * AIConfiguration
 */
@Entity
@Table(name = "ai_insight_logs")
public class AIInsightLog {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "api_id")
  private API api;

  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  @Column(name = "prompt")
  private String prompt;

  @Column(name = "response")
  private String response;

  @Column(name = "tokens_used")
  private int tokensUsed;

  @Column(name = "created_date", updatable = false, nullable = false)
  private LocalDateTime createdDate;

  @ManyToOne
  @JoinColumn(name = "created_by_id")
  private User promptedBy;

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public API getApi() {
    return api;
  }

  public void setApi(API api) {
    this.api = api;
  }

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }

  public String getPrompt() {
    return prompt;
  }

  public void setPrompt(String prompt) {
    this.prompt = prompt;
  }

  public String getResponse() {
    return response;
  }

  public void setResponse(String response) {
    this.response = response;
  }

  public int getTokensUsed() {
    return tokensUsed;
  }

  public void setTokensUsed(int tokensUsed) {
    this.tokensUsed = tokensUsed;
  }

  public LocalDateTime getCreatedDate() {
    return createdDate;
  }

  public User getPromptedBy() {
    return promptedBy;
  }

  public void setPromptedBy(User promptedBy) {
    this.promptedBy = promptedBy;
  }
}
