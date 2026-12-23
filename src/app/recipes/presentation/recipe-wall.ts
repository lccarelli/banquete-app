import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { Notice } from '@shared/presentation/notice';
import { Recipe } from '../domain/recipe';
import { SharedRecipe } from '../domain/shared-recipe';
import { RecipeListStore, RecipeSource } from './recipe-list.store';
import { RecipePin } from './recipe-pin';

function columnCount(): number {
  if (window.innerWidth >= 1024) {
    return 4;
  }
  return window.innerWidth >= 768 ? 3 : 2;
}

@Component({
  selector: 'app-recipe-wall',
  imports: [RecipePin, Notice, Icon],
  providers: [RecipeListStore],
  templateUrl: './recipe-wall.html',
})
export class RecipeWall implements OnInit {
  protected readonly store = inject(RecipeListStore);
  private readonly columns = signal(columnCount());

  readonly source = input.required<RecipeSource>();
  readonly emptyMessage = input.required<string>();
  readonly shares = input<ReadonlyMap<string, SharedRecipe>>(new Map());

  protected readonly wall = computed(() => {
    const columns: Recipe[][] = Array.from({ length: this.columns() }, () => []);
    this.store.recipes().forEach((recipe, index) => columns[index % columns.length].push(recipe));
    return columns;
  });

  constructor() {
    const onResize = () => this.columns.set(columnCount());
    window.addEventListener('resize', onResize);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('resize', onResize));
  }

  ngOnInit(): void {
    void this.store.reload(this.source());
  }

  reload(source: RecipeSource): Promise<void> {
    return this.store.reload(source);
  }
}
