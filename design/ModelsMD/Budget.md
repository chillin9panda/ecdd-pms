### Funds  
id: uuid: pk  
currency: uuid: fk->Currency.id  
totalAmount: BigDecimal  
allocatedAmount: BigDecimal  
remainingAmount: BigDecimal  
createdDate: DateTime  
updatedDate: DateTime  
  
### FundIncome  
id: uuid: pk    
source: uuid: fk->FundSources.id    
amount: BigDecimal     
currency: uuid: fk->Currency.id    
receivedDate: Date    
description: string    
createdDate: DateTime    
createdBy: uuid: fk->Users.id    
isDeleted: boolean    
deletedBy: uuid: fk->Users.id    
deletedDate: DateTime    
    
### FundSources    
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
