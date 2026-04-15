### Reports 
id: uuid: pk  
name: string  
remark: string  
reportType: string
from: Date  
to: Date  
filePath: string  
status: enum(Success, Failed)  
isApproved: boolean  
approvedBy: uuid: fk -> Users.id  
approvedDate: DateTime  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id  
isDeleted: boolean  
deletedBy: uuid: fk -> Users.id  
deletedDate: DateTime
  
### ReportViewLog  
id: uuid: pk  
viewedBy: uuid: fk->Users.id  
viewedDate: DateTime  
isDownloaded: boolean  
