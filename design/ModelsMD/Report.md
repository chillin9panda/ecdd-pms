### Reports 
id: uuid: pk  
name: string  
remark: string  
reportType: uuid: fk -> ReportType.id  
from: Date  
to: Date  
filePath: string  
isApproved: boolean  
approvedBy: uuid: fk -> Users.id  
approvedDate: DateTime  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
isDeleted: boolean  
deletedBy: uuid: fk -> Users.id  
deletedDate: DateTime
  
### ReportType      
id: uuid: pk  
name: string  
description: string  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
updatedDate: DateTime  
updatedBy: uuid: fk -> Users.id  
  
### ReportGenerationLog      
id: uuid: pk  
report: uuid: fk -> Reports.id  
generatedBy: uuid: fk -> Users.id  
generatedDate: DateTime  
generatedFormat: enum(PDF, CSV, XLSX)  
parameters: string  
status: enum(Success, Failed)  
  
### ReportViewLog  
id: uuid: pk  
viewedBy: uuid: fk->Users.id  
viewedDate: DateTime  
isDownloaded: boolean  
