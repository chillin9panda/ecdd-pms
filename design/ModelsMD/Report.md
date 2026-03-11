### Reports 
id: uuid: pk  
name: string  
description: string  
isApproved: boolean  
approvedBy: uuid: fk -> Users.id  
approvedDate: DateTime  
isDeleted: boolean  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
deletedDate: uuid: fk -> Users.id  
  
### ReportType      
id: uuid: pk  
name: string  
description: string  
reportType: uuid: fk -> ReportType.id  
generatedFilePath: string  
generatedFormat: enum(PDF, CSV, XLSX)  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
updatedDate: DateTime  
updatedBy: uuid: fk -> Users.id  
  
### ReportGenerationLog      
id: uuid: pk  
report: uuid: fk -> Reports.id  
generatedBy: uuid: fk -> Users.id  
generatedDate: DateTime  
parameters: string  
status: enum(Success, Failed)  
filePath: string  
