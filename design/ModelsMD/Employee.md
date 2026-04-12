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
