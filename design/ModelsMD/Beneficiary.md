### Beneficiary  
id: uuid: pk    
title: string  
firstName: string    
middleName: string    
lastName: string    
gender: enum(Male, Female)    
dateOfBirth: date    
phoneNumber: string    
email: string    
address: string    
beneficiaryType: uuid: fk->BeneficiaryType.id    
isDisabled: boolean  
isActive: boolean    
isDeleted: boolean    
createdDate: DateTime    
createdBy: uuid: fk->Users.id     
deletedBy: uuid: fk->Users.id     
deletedDate: DateTime    
    
### BeneficiaryType    
id: uuid: pk    
name: string    
category: string    
description: string    
createdBy: uuid: fk->Users.id     
createdDate: DateTime    
isActive: boolean    
    
### BeneficiaryAttendance    
id: uuid: pk    
beneficiary: uuid: fk->Beneficiary.id    
project: uuid: fk->Projects.id    
task: uuid: fk->Tasks.id    
date: Date    
isPresent: boolean    
absenceReason: string  
recordedBy: uuid: fk->Users.id    
createdDate: DateTime  
