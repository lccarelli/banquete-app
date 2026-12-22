import { Component, computed, inject, input, linkedSignal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/presentation/icon';
import { QuickFilter, QuickFilters } from '@shared/presentation/quick-filters';
import { GetFeed } from '../application/get-feed.use-case';
import { FeedOrder } from '../domain/feed-order';
import { RecipeSource } from './recipe-list.store';
import { RecipeWall } from './recipe-wall';

@Component({
  selector: 'app-feed',
  imports: [RouterLink, Icon, QuickFilters, RecipeWall],
  templateUrl: './feed.page.html',
})
export class FeedPage {
  private readonly getFeed = inject(GetFeed);
  private readonly wall = viewChild.required(RecipeWall);

  protected readonly orders: readonly QuickFilter<FeedOrder>[] = [
    { value: 'newest', label: 'Más recientes' },
    { value: 'most-liked', label: 'Más me gusta' },
  ];
  readonly requestedOrder = input<FeedOrder | undefined>(undefined, { alias: 'order' });

  protected readonly order = linkedSignal<FeedOrder>(() => this.requestedOrder() ?? 'newest');
  protected readonly source = computed<RecipeSource>(() => {
    const order = this.order();
    return (after) => this.getFeed.execute({ order, after });
  });

  protected showFeed(order: FeedOrder): void {
    if (order === this.order()) {
      return;
    }
    this.order.set(order);
    void this.wall().reload(this.source());
  }
}
