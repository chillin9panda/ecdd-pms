### TaskPriority  
id: uuid: pk  
name: string  
description: string  
isActive: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deactivatedBy: uuid: fk->Users.id  
  
### TaskStatus    
id: uuid: pk  
name: string  
description: string  
isActive: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deactivatedBy: uuid: fk->Users.id  
  
### Task  
id: uuid: pk  
project: uuid: fk->Projects.id
name: string  
description: string  
scope: string  
deadline: DateTime  
startDate: DateTime  
endDate: DateTime  
isComplete: boolean  
isDeleted: boolean  
createdDate: DateTime  
deletedDate: DateTime  
createdBy: uuid: fk->Users.id  
deletedBy: uuid: fk->Users.id  
status: uuid: fk->TaskStatus.id  
priority: uuid: fk->TaskPriority.id  

### TaskBeneficiaries    
id: uuid: pk  
task: uuid: fk -> Tasks.id  
beneficiaryId: uuid: fk -> Beneficiary.id  
assignedDate: DateTime  
assignedBy: uuid: fk -> Users.id  
isActive: boolean  
removedDate: DateTime  
removedBy: uuid: fk -> Users.id  

### TaskAssignedTeams    
id: uuid: pk  
team: uuid: fk->Teams.id  
task: uuid: fk->Tasks.id  
user: uuid: fk->Users.id  
isRemoved: boolean  
assignedDate: DateTime  
assignedBy: uuid: fk->Users.id  
removedBy: uuid: fk->Users.id  
removedDate: DateTime  
  
### TaskTypes    
id: uuid: pk  
name: string  
description: string  
isActive: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deactivatedBy: uuid: fk->Users.id  
  
### TaskTypeAssignments  
id: uuid: pk  
task: uuid: fk->Tasks.id  
taskType: uuid: fk->TaskTypes.id  
assignedDate: DateTime  
assignedBy: uuid: fk->Users.id  
isRemoved: boolean  
removedDate: DateTime  
removedBy: uuid: fk->Users.id  
  
### TaskStatusChangeLog    
id: uuid: pk  
task: uuid: fk->Tasks.id  
reason: string  
changedFrom: fk->TaskStatus.id  
changedTo: fk->TaskStatus.id  
changedBy: uuid: fk->Users.id  
changedDate: DateTime  
  
### TaskPriorityChangeLog  
id: uuid: pk  
task: uuid: fk->Tasks.id  
reason: string  
changedFrom: fk->TaskPriority.id  
changedTo: fk->TaskPriority.id  
changedBy: uuid: fk->Users.id  
changedDate: DateTime  
  
### TaskBudget  
id: uuid: pk   
task: uuid: fk->Tasks.id  
totalAmount: BigDecimal  
usedAmount: BigDecimal  
remainingAmount: BigDecimal  
createdDate: DateTime  
updatedDate: DateTime  
  
### TaskBudgetEntry  
id: uuid: pk   
taskBudget: uuid: fk->TaskBudget.id  
entryType: enum(Addition, Deduction)  
amount: BigDecimal  
reason: string   
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
  
### TaskTimeChangeLog    
id: uuid: pk  
task: uuid: fk->Tasks.id  
reason: string  
changed: string  
changedFrom: DateTime  
changedTo: DateTime  
changedBy: uuid: fk->Users.id  
changedDate:DateTime   
  
### TaskDependencies  
id: uuid
predecessorTask: uuid: fk->Tasks.id
successorTask: uuid: fk->Tasks.id
dependencyType: enum (Finish to Start, Start to Start, Finish to Finish, Start to Finish)  
