### DisabilitityTypes  
id: uuid: pk  
name: string  
description: string  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
  
### IndividualDisability  
id: uuid: pk  
disabilityType: uuid: fk->DisabilityTypes.id  
employee: uuid: fk->Employees.id  
beneficiary: uuid: fk->Beneficiary.id  
addedDate: DateTime  
addedBy: uuid: fk->Users.id  
