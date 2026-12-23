import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { WatchUnreadNotifications } from '../application/watch-unread-notifications.use-case';
import { NotificationsPanel } from './notifications-panel';

@Component({
  selector: 'app-notifications-bell',
  imports: [Icon, NotificationsPanel],
  template: `
    <button
      type="button"
      class="boton-campana"
      [attr.aria-label]="label()"
      (click)="open.set(true)"
    >
      <app-icon name="bell" />
      @if (unread()) {
        <span class="campana-contador" aria-hidden="true">{{
          unread() > 9 ? '9+' : unread()
        }}</span>
      }
    </button>
    @if (open()) {
      <app-notifications-panel [unread]="unread()" (closed)="open.set(false)" />
    }
  `,
})
export class NotificationsBell {
  protected readonly unread = signal(0);
  protected readonly open = signal(false);
  protected readonly label = computed(() => {
    const unread = this.unread();
    if (unread === 0) {
      return 'Avisos';
    }
    return unread === 1 ? 'Avisos, 1 sin leer' : `Avisos, ${unread} sin leer`;
  });

  constructor() {
    const stop = inject(WatchUnreadNotifications).execute((unread) => this.unread.set(unread));
    inject(DestroyRef).onDestroy(stop);
  }
}
