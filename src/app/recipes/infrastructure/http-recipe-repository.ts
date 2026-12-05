import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '@shared/infrastructure/api-url';
import { FeedOrder } from '../domain/feed-order';
import { RecipeId } from '../domain/recipe';
import { RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';
import { RecipePageResponse } from './recipe-response';
import { toRecipePage } from './to-recipe';

const PAGE_SIZE = 10;

const API_ORDERS: Record<FeedOrder, string> = {
  newest: 'fecha',
  'most-liked': 'megusta',
  'most-saved': 'guardadas',
  'most-shared': 'compartidas',
};

@Injectable()
export class HttpRecipeRepository implements RecipeRepository {
  private readonly http = inject(HttpClient);
  private readonly recipesUrl = `${inject(API_URL)}/publicaciones`;

  async findFeedPage(order: FeedOrder, offset: number): Promise<RecipePage> {
    const params = { orden: API_ORDERS[order], offset, limit: PAGE_SIZE };
    const response = await firstValueFrom(
      this.http.get<RecipePageResponse>(this.recipesUrl, { params }),
    );
    return toRecipePage(response);
  }

  async addLike(id: RecipeId): Promise<void> {
    await firstValueFrom(this.http.post(`${this.recipesUrl}/${id}/megusta`, null));
  }

  async removeLike(id: RecipeId): Promise<void> {
    await firstValueFrom(this.http.delete(`${this.recipesUrl}/${id}/megusta`));
  }
}
