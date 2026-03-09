### Notification  
id:	uuid: pk  
title: string  
message: string  
notificationCategory: fk->NotificationCatagory.id  
priority: Enum(Low, Medium, High, Urgent)  
link_url: string  
createdDate: DateTime  
  
### NotificationCatagory  
id: uuid: pk  
name: string  
description: string  
isActive: boolean  
createdDate: DateTime  
  
### UserNotification      
id: uuid: pk  
notification: uuid: fk->Notifications.id  
user: uuid: fk->Users.id  
isRead: boolean  
readDate: DateTime  
createdDate: DateTime  
