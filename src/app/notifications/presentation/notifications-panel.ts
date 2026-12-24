import {
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { Icon } from '@shared/presentation/icon';
import { RelativeDatePipe } from '@shared/presentation/relative-date.pipe';
import { GetNotifications } from '../application/get-notifications.use-case';
import { MarkAllNotificationsRead } from '../application/mark-all-notifications-read.use-case';
import { MarkNotificationRead } from '../application/mark-notification-read.use-case';
import { RemoveNotification } from '../application/remove-notification.use-case';
import { Notification } from '../domain/notification';
import { ACTION_LABELS } from './notification-labels';

@Component({
  selector: 'app-notifications-panel',
  imports: [Icon, RelativeDatePipe],
  templateUrl: './notifications-panel.html',
})
export class NotificationsPanel {
  private readonly getNotifications = inject(GetNotifications);
  private readonly markNotificationRead = inject(MarkNotificationRead);
  private readonly markAllNotificationsRead = inject(MarkAllNotificationsRead);
  private readonly removeNotification = inject(RemoveNotification);
  private readonly router = inject(Router);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly unread = input(0);
  readonly closed = output<void>();

  protected readonly actions = ACTION_LABELS;
  protected readonly notifications = signal<readonly Notification[] | null>(null);
  protected readonly failed = signal(false);

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
    this.getNotifications
      .execute()
      .then((notifications) => this.notifications.set(notifications))
      .catch(() => this.failed.set(true));
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected async open(notification: Notification): Promise<void> {
    if (!notification.read) {
      void this.markNotificationRead.execute(notification.id).catch(() => undefined);
    }
    this.close();
    await this.router.navigate(['/recipes', notification.recipe.id]);
  }

  protected async markAll(): Promise<void> {
    await this.markAllNotificationsRead.execute().catch(() => undefined);
    this.notifications.update((list) => list?.map((item) => ({ ...item, read: true })) ?? null);
  }

  protected async remove(notification: Notification): Promise<void> {
    await this.removeNotification.execute(notification.id).catch(() => undefined);
    this.notifications.update((list) => list?.filter(({ id }) => id !== notification.id) ?? null);
  }
}
