### Employees  
id: uuid: pk   
title: string  
firstName: string    
middleName: string    
lastName: string    
gender: enum(Male, Female)  
phoneNumber: string    
email: string   
address: string  
isDisabled: boolean  
status: uuid: fk->EmployeeStatus.id  
employmentType: uuid: fk->EmploymentTypes.id  
isDeleted: boolean    
createdDate: DateTime    
createdBy: uuid: fk->Users.id    
deletedDate: DateTime    
  
### EmployeeStatus  
id: uuid: pk  
name: string  
description: string  
isActive: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deactivatedBy: uuid: fk->Users.id  
  
### EmployeeStatusChangeLog  
id: uuid: pk  
employee: uuid: fk->Employees.id  
reason: string  
changedFrom: fk->EmployeeStatus.id  
changedTo: fk->EmployeeStatus.id  
changedBy: uuid: fk->Users.id  
changedDate:DateTime  
  
### EmploymentTypes    
id: uuid: pk  
name: string  
description: string  
isActive: boolean  
createdDate: DateTime  
changedBy: uuid: fk->Users.id  
  
### EmploymentTypeChangeLog  
id: uuid: pk  
employee: uuid: fk->Employees.id  
reason: string  
changedFrom: fk->EmploymentTypes.id    
changedTo: fk->EmploymentTypes.id  
changedBy: uuid: fk->Users.id   
changedDate:DateTime  
  
### EmployeeSupervisors  
id: uuid: pk  
from: DateTime  
to: DateTime  
supervisor: uuid: fk->Employees.id  
supervisee: uuid: fk->Employees.id  
earlyTermination: DateTime  
earlyTerminationReason: string  
isActive: boolean  
assignedDate: DateTime  
assignedBy: uuid: fk->Users.id  
  
### EmployeeAssignedRoles  
id: uuid: pk    
employee: uuid: fk->Employees.id    
role: uuid: fk->EmployeeRoles.id    
assignedBy: uuid: fk->Users.id    
assignedDate: DateTime    
isDeleted: boolean    
deletedBy: uuid: fk->Users.id    
deletedDate: DateTime  
  
### EmployeeRoles  
id: uuid: pk    
name: string    
isActive: boolean     
createdDate: DateTime  
  
### Departments  
id: uuid: pk  
name: string  
description: string  
isDeleted: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deletedDate: DateTime  
deleledBy: uuid: fk->Users.id  
  
### AssignedDepartments  
id: uuid: pk    
employee: uuid: fk->Employees.id    
department: uuid: fk->Departments.id    
assignedBy: uuid: fk->Users.id    
assignedDate: DateTime    
isDeleted: boolean    
deletedBy: uuid: fk->Users.id    
deletedDate: DateTime  

### EmployeeAttendance  
id: uuid: pk    
employee: uuid: fk->Employees.id    
project: uuid: fk->Projects.id    
task: uuid: fk->Tasks.id    
date: Date    
isPresent: boolean    
absenceReason: string  
recordedBy: uuid: fk->Users.id    
createdDate: DateTime  
