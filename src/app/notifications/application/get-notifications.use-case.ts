import { Injectable, inject } from '@angular/core';
import { Notification } from '../domain/notification';
import { Notifications } from '../domain/notifications';

@Injectable({ providedIn: 'root' })
export class GetNotifications {
  private readonly notifications = inject(Notifications);

  execute(): Promise<Notification[]> {
    return this.notifications.latest();
  }
}
