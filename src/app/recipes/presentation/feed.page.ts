import { Component, OnInit, inject } from '@angular/core';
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
import { FeedOrder } from '../domain/feed-order';
import { Recipe } from '../domain/recipe';
import { confirmRemoval } from './confirm-removal';
import { FeedStore } from './feed.store';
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
  providers: [FeedStore],
  templateUrl: './feed.page.html',
  styleUrl: './feed.page.scss',
})
export class FeedPage implements OnInit {
  protected readonly store = inject(FeedStore);
  private readonly modals = inject(ModalController);
  private readonly alerts = inject(AlertController);

  constructor() {
    addIcons({ add });
  }

  ngOnInit(): void {
    void this.store.reload();
  }

  protected changeOrder(order: FeedOrder): void {
    void this.store.reload(order);
  }

  protected async compose(): Promise<void> {
    const modal = await this.modals.create({ component: PublishRecipePage });
    await modal.present();
    const { role } = await modal.onWillDismiss();
    if (role === PUBLISHED) {
      await this.store.reload('newest');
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
