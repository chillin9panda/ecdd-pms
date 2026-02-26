### User
- userId
- name
- email
- password
- isActive
- createdDate

### Roles
- roleId
- name
- description
- addedDate
- isDeleted
### AssignedRoles
- assignedRoleId
- roleId
- userId
- assignedOn
- isDeleted
- deletedBy
- deletedOn

### Project

- projectId
- title
- description
- startDate
- endDate
- deadline
- status
- isDeleted
- deletedDate
-  deletedBy
### ProjectDateChange
- projectDateChangeId
- projectId
- dateType
- oldDate
- newDate
- changeReason
- changedBy
- changeDate
### Task

- taskId
- projectId
- name
- description
- status
- progress
- isDeleted
- deletedDate
- deletedBy
### Beneficiary

- beneficiaryId
- name
- demographicInfo
- needs
- isDeleted
- deletedDate
- deletedBy
### Report

- reportId
- reportType
- relatedProjectId
- generatedBy
- generatedDate
- fileName
- filePath
- approvalStatus
- approvedBy
- approvedDate
- isDeleted
- deletedDate
### Expenditure

- expenditureId
- amount
- date
- description
- isDeleted
- deletedDate
- deletedBy
### AIInsight
- insightId
- type
- generatedDate
- summary
  
### IncomingFund

- incomingFundId
- source
- amount
- receivedDate
- referenceNumber
- isDeleted
- deletedDate
- deletedBy

### ProjectBudgetAllocation

- projectBudgetAllocationId
- projectId
- allocatedAmount
- allocationDate
- allocatedBy


### ProjectBudgetAllocationChange

- projectBudgetAllocationChangeId
- projectBudgetAllocationId
- previousAmount
- newAmount
- changeReason
- changedBy
- changeDate

### TaskBudgetAllocation

- taskBudgetAllocationId
- taskId
- allocatedAmount
- allocationDate
- allocatedBy

### TaskBudgetAllocationChange

- taskBudgetAllocationChangeId
- taskBudgetAllocationId
- previousAmount
- newAmount
- changeReason
- changedBy
- changeDate