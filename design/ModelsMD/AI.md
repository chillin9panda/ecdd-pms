### APIs  
id: uuid: pk  
name: string  
provider: string  
model: string  
baseUrl: string  
apiKey: string  
isActive: boolean  
isDeleted: boolean  
createdDate: DateTime  
createdBy: uuid: fk -> Users.id   
updatedDate: DateTime  
updatedBy: uuid: fk -> Users.id  
deletedDate: DateTime  
deletedBy: uuid: fk -> Users.id   
  
### AIInsightLogs  
id: uuid: pk  
apiId: uuid: fk -> APIs.id  
projectId: uuid: fk -> Project.id  
taskId: uuid: fk -> Task.id  
prompt: text  
response: text  
tokensUsed: integer  
createdDate: DateTime  
generatedBy: uuid: fk -> Users.id  
