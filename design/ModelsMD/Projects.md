### ProjectPriority  
id: uuid: pk  
name: string  
description: string  
isDeleted: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deletedDate: DateTime  
deletedBy: uuid: fk->Users.id  
  
### ProjectStatus      
id: uuid: pk  
name: string  
description: string  
isDeleted: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deletedDate: DateTime  
deletedBy: uuid: fk->Users.id  
  
### Project      
id: uuid: pk  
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
status: uuid: fk->ProjectStatus.id  
priority: uuid: fk->ProjectPriority.id  
  
### ProjectBeneficiaries      
id: uuid: pk  
project: uuid: fk -> Project.id  
beneficiaryId: uuid: fk -> Beneficiary.id  
assignedDate: DateTime  
assignedBy: uuid: fk -> Users.id  
isActive: boolean  
removedDate: DateTime  
removedBy: uuid: fk -> Users.id  
  
### ProjectAssignedTeams      
id: uuid: pk  
team: uuid: fk->Teams.id  
project: uuid: fk->Projects.id  
user: uuid: fk->Users.id  
isRemoved: boolean  
assignedDate: DateTime  
assignedBy: uuid: fk->Users.id  
removedBy: uuid: fk->Users.id  
removedDate: DateTime  
  
### ProjectTypes      
id: uuid: pk  
name: string  
description: string  
isDeleted: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deletedDate: DateTime  
deletedBy: uuid: fk->Users.id  

### ProjectTypeAssignments  
id: uuid: pk
project: uuid: fk->Project.id
projectType: uuid: fk->ProjectTypes.id
assignedDate: DateTime
assignedBy: uuid: fk->Users.id
isRemoved: boolean
removedDate: DateTime
removedBy: uuid: fk->Users.id
  
### ProjectBudget    
id: uuid: pk   
project: uuid: fk->Projects.id  
totalAmount: BigDecimal  
usedAmount: BigDecimal  
remainingAmount: BigDecimal  
createdDate: DateTime  
updatedDate: DateTime  
  
### ProjectBudgetEntry  
id: uuid: pk   
projectBudget: uuid: fk->ProjectBudget.id  
entryType: enum(Addition, Deduction)  
amount: BigDecimal  
reason: string   
task: uuid: fk->Tasks.id  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
isDeleted: boolean
deletedDate: DateTime  
deletedBy: uuid: fk -> Users.id  
  
### ProjectStatusChangeLog    
id: uuid: pk  
project: uuid: fk->Projects.id  
reason: string  
changedFrom: fk->ProjectStatus.id  
changedTo: fk->ProjectStatus.id  
changedBy: uuid: fk->Users.id  
changedDate:DateTime  
  
### ProjectPriorityChangeLog      
id: uuid: pk  
project: uuid: fk->Projects.id  
reason: string  
changedFrom: fk->ProjectPriority.id  
changedTo: fk->ProjectPriority.id  
changedBy: uuid: fk->Users.id  
changedDate:DateTime  
  
### ProjectTimeChangeLog    
id: uuid: pk  
project: uuid: fk->Projects.id  
reason: string  
changed: string  
changedFrom: DateTime  
changedTo: DateTime  
changedBy: uuid: fk->Users.id  
changedDate:DateTime   
