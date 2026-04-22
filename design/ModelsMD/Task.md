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
status: string

### TaskBeneficiaries    
id: uuid: pk  
task: uuid: fk -> Tasks.id  
beneficiaryId: uuid: fk -> Beneficiary.id  
assignedDate: DateTime  
assignedBy: uuid: fk -> Users.id  
isActive: boolean  
removedDate: DateTime  
removedBy: uuid: fk -> Users.id  

### TaskBudgetEntry  
id: uuid: pk   
entryType: enum(Addition, Deduction)  
amount: BigDecimal  
reason: string   
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
