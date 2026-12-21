import { Component, OnInit, inject, signal } from '@angular/core';
import {
  InfiniteScrollCustomEvent,
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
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
  AlertController,
  ModalController,
  RefresherCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';
import { GetFeed } from '../application/get-feed.use-case';
import { FeedOrder } from '../domain/feed-order';
import { Recipe } from '../domain/recipe';
import { confirmRemoval } from './confirm-removal';
import { RecipeListStore } from './recipe-list.store';
import { PUBLISHED, PublishRecipePage } from './publish-recipe.page';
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
    IonFab,
    IonFabButton,
    IonIcon,
    IonRefresher,
    IonRefresherContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonToast,
    IonFab,
    IonFabButton,
    IonIcon,
    RecipeCard,
  ],
  providers: [RecipeListStore],
  templateUrl: './feed.page.html',
  styleUrl: './feed.page.scss',
})
export class FeedPage implements OnInit {
  protected readonly store = inject(RecipeListStore);
  private readonly getFeed = inject(GetFeed);
  protected readonly order = signal<FeedOrder>('newest');
  private readonly modals = inject(ModalController);
  private readonly alerts = inject(AlertController);

  constructor() {
    addIcons({ add });
  }

  ngOnInit(): void {
    void this.showFeed('newest');
  }

  protected showFeed(order: FeedOrder): Promise<void> {
    this.order.set(order);
    return this.store.reload((after) => this.getFeed.execute({ order, after }));
  }

  protected async compose(): Promise<void> {
    const modal = await this.modals.create({ component: PublishRecipePage });
    await modal.present();
    const { role } = await modal.onWillDismiss();
    if (role === PUBLISHED) {
      await this.showFeed('newest');
    }
  }

  protected async remove(recipe: Recipe): Promise<void> {
    if (await confirmRemoval(this.alerts, recipe)) {
      await this.store.remove(recipe);
    }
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
