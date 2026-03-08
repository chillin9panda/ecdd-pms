### Funds  
id: uuid: pk  
currency: uuid: fk->Currency.id  
totalAmount: BigDecimal  
allocatedAmount: BigDecimal  
remainingAmount: BigDecimal  
createdDate: DateTime  
updatedDate: DateTime  
  
### BudgetIncome  
id: uuid: pk    
budgetSource: uuid: fk->BudgetSources.id    
projectId: uuid: fk->Projects.id    
amount: BigDecimal     
currency: uuid: fk->Currency.id    
receivedDate: Date    
description: string    
createdDate: DateTime    
createdBy: uuid: fk->Users.id    
isDeleted: boolean    
deletedBy: uuid: fk->Users.id    
deletedDate: DateTime    
    
### BudgetSources    
id: uuid: pk    
name: string    
description: string    
createdDate: DateTime    
createdBy: uuid: fk->Users.id    
isDeleted: boolean    
deletedBy: uuid: fk->Users.id    
deletedDate: DateTime    
    
### Currency    
id: uuid: pk    
code: string    
name: string    
symbol: string    
isActive: boolean    
createdDate: DateTime    
createdBy: uuid: fk->Users.id  
