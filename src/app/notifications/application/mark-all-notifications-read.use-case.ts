import { Injectable, inject } from '@angular/core';
import { Notifications } from '../domain/notifications';

@Injectable({ providedIn: 'root' })
export class MarkAllNotificationsRead {
  private readonly notifications = inject(Notifications);

  execute(): Promise<void> {
    return this.notifications.markAllRead();
  }
}
