import { News } from './news';
import { Notification } from './notification';

export abstract class Notifications {
  abstract send(news: News): Promise<void>;
  abstract latest(): Promise<Notification[]>;
  abstract watchUnread(onCount: (unread: number) => void): () => void;
  abstract markRead(id: string): Promise<void>;
  abstract markAllRead(): Promise<void>;
  abstract remove(id: string): Promise<void>;
}
