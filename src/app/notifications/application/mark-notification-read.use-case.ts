import { Injectable, inject } from '@angular/core';
import { Notifications } from '../domain/notifications';

@Injectable({ providedIn: 'root' })
export class MarkNotificationRead {
  private readonly notifications = inject(Notifications);

  execute(id: string): Promise<void> {
    return this.notifications.markRead(id);
  }
}
