import { Injectable, inject } from '@angular/core';
import { Notifications } from '../domain/notifications';

@Injectable({ providedIn: 'root' })
export class WatchUnreadNotifications {
  private readonly notifications = inject(Notifications);

  execute(onCount: (unread: number) => void): () => void {
    return this.notifications.watchUnread(onCount);
  }
}
