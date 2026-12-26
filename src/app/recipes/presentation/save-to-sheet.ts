import {
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomainError } from '@shared/domain/domain-error';
import { Icon } from '@shared/presentation/icon';
import { CreateCookbook } from '../application/create-cookbook.use-case';
import { FillCookbook } from '../application/fill-cookbook.use-case';
import { GetMyCookbooks } from '../application/get-my-cookbooks.use-case';
import { SaveRecipe } from '../application/save-recipe.use-case';
import { UnsaveRecipe } from '../application/unsave-recipe.use-case';
import { COOKBOOK_NAME_MAX_LENGTH, Cookbook, CookbookId } from '../domain/cookbook';
import { Recipe } from '../domain/recipe';
import { initialOf } from '../domain/initial-index';

const CHANGE_ERROR = 'No pudimos guardar el cambio.';

@Component({
  selector: 'app-save-to-sheet',
  imports: [FormsModule, Icon],
  templateUrl: './save-to-sheet.html',
})
export class SaveToSheet {
  private readonly getMyCookbooks = inject(GetMyCookbooks);
  private readonly createCookbook = inject(CreateCookbook);
  private readonly fillCookbook = inject(FillCookbook);
  private readonly saveRecipe = inject(SaveRecipe);
  private readonly unsaveRecipe = inject(UnsaveRecipe);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly recipe = input.required<Recipe>();
  readonly changed = output<Recipe>();
  readonly closed = output<void>();

  protected readonly nameMax = COOKBOOK_NAME_MAX_LENGTH;
  protected readonly cookbooks = signal<readonly Cookbook[] | null>(null);
  protected readonly inside = signal<ReadonlySet<CookbookId>>(new Set());
  protected readonly busy = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly naming = signal(false);
  protected readonly name = signal('');

  constructor() {
    afterNextRender(() => {
      this.dialog().nativeElement.showModal();
      void this.load();
    });
  }

  protected letter(): string {
    return initialOf(this.recipe().content.title);
  }

  protected toggleSaved(): Promise<void> {
    const recipe = this.recipe();
    return this.act(async () =>
      this.changed.emit(
        recipe.savedByMe
          ? await this.unsaveRecipe.execute({ recipe })
          : await this.saveRecipe.execute({ recipe }),
      ),
    );
  }

  protected toggle(id: CookbookId): Promise<void> {
    return this.act(async () => {
      if (this.inside().has(id)) {
        await this.fillCookbook.take(id, this.recipe().id);
        this.inside.update((ids) => new Set([...ids].filter((each) => each !== id)));
        return;
      }
      await this.addTo(id);
    });
  }

  protected create(): Promise<void> {
    return this.act(async () => {
      const id = await this.createCookbook.execute({ name: this.name(), about: '' });
      await this.addTo(id);
      this.naming.set(false);
      this.name.set('');
      this.cookbooks.set(await this.getMyCookbooks.execute());
    });
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  private async addTo(id: CookbookId): Promise<void> {
    this.changed.emit(await this.fillCookbook.add(id, this.recipe()));
    this.inside.update((ids) => new Set([...ids, id]));
  }

  private async load(): Promise<void> {
    await this.act(async () => {
      const [mine, inside] = await Promise.all([
        this.getMyCookbooks.execute(),
        this.getMyCookbooks.containing(this.recipe().id),
      ]);
      this.cookbooks.set(mine);
      this.inside.set(new Set(inside));
    });
  }

  private async act(action: () => Promise<void>): Promise<void> {
    this.busy.set(true);
    this.errorMessage.set(null);
    try {
      await action();
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : CHANGE_ERROR);
    }
    this.busy.set(false);
  }
}
