export class PageUnavailable extends Error {}

export abstract class RecipePages {
  abstract read(url: string): Promise<string>;
}
