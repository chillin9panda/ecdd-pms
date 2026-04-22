### Teams  
id: uuid: pk  
name: string  
isActive: boolean  
createdDate: DateTime  
createdBy: fk->Users.id  
isDeleted: boolean  
deletedBy: fk->Users.id  
deletedDate: DateTime
  
### TeamMembers    
id: uuid: pk  
user: fk->Users.id  
team: uuid: fk->Teams.id  
isLeader: boolean  
joinedDate: DateTime  
addedBy: fk->Users.id  
isRemoved: boolean  
removedDate: DateTime  
removedBy: fk->Users.id  

### ProjectAssignedTeams      
id: uuid: pk  
team: uuid: fk->Teams.id  
project: uuid: fk->Projects.id  
task: uuid: fk->Task.id  
user: uuid: fk->Users.id  
isRemoved: boolean  
assignedDate: DateTime  
assignedBy: uuid: fk->Users.id  
removedBy: uuid: fk->Users.id  
removedDate: DateTime  
  
