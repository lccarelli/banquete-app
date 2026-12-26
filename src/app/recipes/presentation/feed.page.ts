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
import { SeasonFlyer } from './season-flyer';
import { RecipeWall } from './recipe-wall';

type KindFilter = RecipeKind | 'all';

@Component({
  selector: 'app-feed',
  imports: [RouterLink, Icon, QuickFilters, SortMenu, RecipeWall, SeasonFlyer],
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
  readonly order = input<FeedOrder | undefined>();
  readonly kind = input<RecipeKind | undefined>();

  protected readonly selectedOrder = linkedSignal<FeedOrder>(() => this.order() ?? 'newest');
  protected readonly selectedKind = linkedSignal<KindFilter>(() => this.kind() ?? 'all');
  protected readonly source = computed<RecipeSource>(() => {
    const order = this.selectedOrder();
    const kind = this.selectedKind();
    return (after) => this.getFeed.execute({ order, kind: kind === 'all' ? null : kind, after });
  });

  protected showKind(kind: KindFilter): void {
    if (kind !== this.selectedKind()) {
      this.selectedKind.set(kind);
      void this.wall().reload(this.source());
    }
  }

  protected showOrder(order: FeedOrder): void {
    if (order !== this.selectedOrder()) {
      this.selectedOrder.set(order);
      void this.wall().reload(this.source());
    }
  }
}
