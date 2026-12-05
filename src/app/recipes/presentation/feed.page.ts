import { Component, OnInit, inject } from '@angular/core';
import {
  InfiniteScrollCustomEvent,
  IonContent,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToast,
  IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular';
import { FeedOrder } from '../domain/feed-order';
import { FeedStore } from './feed.store';
import { RecipeCard } from './recipe-card';

@Component({
  selector: 'app-feed',
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonToast,
    RecipeCard,
  ],
  providers: [FeedStore],
  templateUrl: './feed.page.html',
  styleUrl: './feed.page.scss',
})
export class FeedPage implements OnInit {
  protected readonly store = inject(FeedStore);

  ngOnInit(): void {
    void this.store.reload();
  }

  protected changeOrder(order: FeedOrder): void {
    void this.store.reload(order);
  }

  protected async refresh(event: RefresherCustomEvent): Promise<void> {
    await this.store.reload();
    await event.target.complete();
  }

  protected async loadMore(event: InfiniteScrollCustomEvent): Promise<void> {
    await this.store.loadMore();
    await event.target.complete();
  }
}
