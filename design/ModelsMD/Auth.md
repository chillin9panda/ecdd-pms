### Users  
id: uuid: pk  
employee: uuid:Employees.id  
username: string  
password: string  
isDeleted: boolean  
isBlocked: boolean  
blockReason: string  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deletedDate: DateTime  
deletedBy: uuid: fk->Users.id  
blockedDate: DateTime  
blockedBy: uuid: fk->Users.id  
  
### Roles    
id: uuid: pk    
name: string    
isActive: boolean     
createdDate: DateTime    
    
### AssignedRoles    
id: uuid: pk    
user: uuid: fk->Users.id    
role: uuid: fk->Roles.id    
assignedBy: uuid: fk->Users.id    
assignedDate: DateTime    
isDeleted: boolean    
deletedBy: uuid: fk->Users.id    
deletedDate: DateTime  
  
### Devices  
id: uuid: pk  
user: uuid: fk->Users.id  
deviceFingerprint: string       #MAC maybe  
ipAddress: string  
isBlocked: boolean  
lastUsed: DateTime  
  
### LoginAttempts  
id: uuid: pk  
device: fk->Devices.id  
user: uuid: fk->Users.id  
inputIdentity: string               #email/username  
macAddress: string  
isSuccess: boolean  
attemptDate: DateTime  
  
