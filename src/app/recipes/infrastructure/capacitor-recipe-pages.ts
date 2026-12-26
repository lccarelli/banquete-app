import { Injectable } from '@angular/core';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { PageUnavailable, RecipePages } from '../application/ports/recipe-pages';

@Injectable()
export class CapacitorRecipePages implements RecipePages {
  async read(url: string): Promise<string> {
    if (!Capacitor.isNativePlatform()) {
      throw new PageUnavailable('Desde la web no podemos abrir links');
    }
    const response = await CapacitorHttp.get({ url, responseType: 'text' }).catch(() => null);
    if (!response || response.status >= 400 || typeof response.data !== 'string') {
      throw new PageUnavailable('No pudimos abrir ese link');
    }
    return response.data;
  }
}
