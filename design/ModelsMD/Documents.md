### DocumentTypes  
id: uuid: pk  
name: string  
description: string  
isActive: boolean  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
updatedDate: DateTime  
updatedBy: uuid: fk -> Users.id  
  
### Documents  
id: uuid: pk  
name: string  
filePath: string  
fileType: enum 
fileSizeKB: integer  
documentType: uuid: fk -> DocumentTypes.id  
project: uuid: fk -> Projects.id  
task: uuid: fk -> Tasks.id  
user: uuid: fk -> Users.id  
beneficiary: uuid: fk -> Beneficiary.id  
uploadedBy: uuid: fk -> Users.id  
uploadedDate: DateTime  
isDeleted: boolean  
deletedBy: uuid: fk -> Users.id  
deletedDate: DateTime  
  
### FilePaths  
id: uuid: pk  
name: string  
description: string  
path: string  
isActive: boolean  
isDeleted: boolean  
createdDate: DateTime  
createdBy: uuid: fk->Users.id  
deletedDate: DateTime  
deletedBy: uuid: fk->Users.id  
