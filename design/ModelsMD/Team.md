### Teams  
id: uuid: pk  
name: string  
isActive: boolean  
createdDate: DateTime  
createdBy: fk->Users.id  
isDeleted: boolean  
deletedBy: fk->Users.id  
  
### TeamMembers    
id: uuid: pk  
userId: fk->Users.id  
teamId: uuid: fk->Teams.id  
isLeader: boolean  
isActive: boolean  
joinedDate: DateTime  
addedBy: fk->Users.id  
leftDate: DateTime  
removedBy: fk->Users.id  
