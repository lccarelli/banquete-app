import { Component, computed, inject, input, linkedSignal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/presentation/icon';
import { QuickFilter, QuickFilters } from '@shared/presentation/quick-filters';
import { SortMenu, SortOption } from '@shared/presentation/sort-menu';
import { GetFeed } from '../application/get-feed.use-case';
import { FeedOrder } from '../domain/feed-order';
import { RECIPE_KINDS, RecipeKind } from '../domain/recipe-kind';
import { RecipeSource } from './recipe-list.store';
import { KIND_PLURAL_LABELS } from './recipe-labels';
import { RecipeWall } from './recipe-wall';

type KindFilter = RecipeKind | 'all';

@Component({
  selector: 'app-feed',
  imports: [RouterLink, Icon, QuickFilters, SortMenu, RecipeWall],
  templateUrl: './feed.page.html',
})
export class FeedPage {
  private readonly getFeed = inject(GetFeed);
  private readonly wall = viewChild.required(RecipeWall);

  protected readonly kinds: readonly QuickFilter<KindFilter>[] = [
    { value: 'all', label: 'Todos' },
    ...RECIPE_KINDS.map((kind) => ({ value: kind, label: KIND_PLURAL_LABELS[kind] })),
  ];
  protected readonly orders: readonly SortOption<FeedOrder>[] = [
    { value: 'newest', label: 'Más recientes', icon: 'clock' },
    { value: 'most-liked', label: 'Más me gusta', icon: 'heart' },
  ];
  readonly requestedOrder = input<FeedOrder | undefined>(undefined, { alias: 'order' });
  readonly requestedKind = input<RecipeKind | undefined>(undefined, { alias: 'kind' });

  protected readonly order = linkedSignal<FeedOrder>(() => this.requestedOrder() ?? 'newest');
  protected readonly kind = linkedSignal<KindFilter>(() => this.requestedKind() ?? 'all');
  protected readonly source = computed<RecipeSource>(() => {
    const order = this.order();
    const kind = this.kind();
    return (after) => this.getFeed.execute({ order, kind: kind === 'all' ? null : kind, after });
  });

  protected showKind(kind: KindFilter): void {
    if (kind !== this.kind()) {
      this.kind.set(kind);
      void this.wall().reload(this.source());
    }
  }

  protected showOrder(order: FeedOrder): void {
    if (order !== this.order()) {
      this.order.set(order);
      void this.wall().reload(this.source());
    }
  }
}
