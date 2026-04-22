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
status: string
  
### ProjectBeneficiaries      
id: uuid: pk  
project: uuid: fk -> Project.id  
beneficiaryId: uuid: fk -> Beneficiary.id  
assignedDate: DateTime  
assignedBy: uuid: fk -> Users.id  
isActive: boolean  
removedDate: DateTime  
removedBy: uuid: fk -> Users.id  
  
### ProjectBudgetEntry  
id: uuid: pk   
entryType: enum(Addition, Deduction)  
amount: BigDecimal  
reason: string   
task: uuid: fk->Tasks.id  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
isDeleted: boolean
deletedDate: DateTime  
deletedBy: uuid: fk -> Users.id  
