import { Injectable, inject } from '@angular/core';
import { News } from '../domain/news';
import { Notifications } from '../domain/notifications';

@Injectable({ providedIn: 'root' })
export class NotifyCooks {
  private readonly notifications = inject(Notifications);

  execute(news: News): Promise<void> {
    return this.notifications.send(news);
  }
}
