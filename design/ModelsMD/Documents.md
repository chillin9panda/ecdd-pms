### Documents  
id: uuid: pk  
name: string  
filePath: string  
fileType: enum 
fileSizeKB: integer  
project: uuid: fk -> Projects.id  
task: uuid: fk -> Tasks.id  
user: uuid: fk -> Users.id  
beneficiary: uuid: fk -> Beneficiary.id  
uploadedBy: uuid: fk -> Users.id  
uploadedDate: DateTime  
isDeleted: boolean  
deletedBy: uuid: fk -> Users.id  
deletedDate: DateTime  
