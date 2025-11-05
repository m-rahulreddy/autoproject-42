import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface NotificationItem {
  _id: string;
  message: string;
  read: boolean;
  createdAt: string;
  meta?: any;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private http: HttpClient) {}

  unreadCount(){ return this.http.get<{count:number}>(`/api/notifications/unread-count`); }
  list(){ return this.http.get<NotificationItem[]>(`/api/notifications`); }
  markRead(){ return this.http.post<{success:true}>(`/api/notifications/mark-read`, {}); }
}
