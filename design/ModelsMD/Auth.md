### Users  
id: uuid: pk    
firstName: string    
lastName: string    
phoneNumber: string    
email: string    
password: string    
isActive: boolean    
isDeleted: boolean    
createdDate: DateTime    
createdBy: uuid: fk->Users.id    
deletedDate: DateTime    
    
### Roles    
id: uuid: pk    
name: string    
isActive: boolean     
createdDate: DateTime    
    
### AssignedRoles    
id: uuid: pk    
userId: uuid: fk->Users.id    
roleId: uuid: fk->Roles.id    
assignedBy: uuid: fk->Users.id    
assignedDate: DateTime    
isDeleted: boolean    
deletedBy: uuid: fk->Users.id    
deletedDate: DateTime  
