import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DomainError } from '@shared/domain/domain-error';
import { Icon } from '@shared/presentation/icon';
import { FindRecipients } from '../application/find-recipients.use-case';
import { ShareRecipe } from '../application/share-recipe.use-case';
import { RecipeId } from '../domain/recipe';
import { MAX_RECIPIENTS } from '../domain/recipe-share';
import { Recipient } from '../domain/recipient';

const TYPING_PAUSE_MS = 250;
const SHARE_ERROR = 'No pudimos compartir la publicación.';

@Component({
  selector: 'app-share-dialog',
  imports: [Icon],
  templateUrl: './share-dialog.html',
})
export class ShareDialog {
  private readonly findRecipients = inject(FindRecipients);
  private readonly shareRecipe = inject(ShareRecipe);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly recipeId = input.required<RecipeId>();
  readonly closed = output<void>();

  protected readonly max = MAX_RECIPIENTS;
  protected readonly text = signal('');
  protected readonly found = signal<readonly Recipient[] | null>(null);
  protected readonly chosen = signal<readonly Recipient[]>([]);
  protected readonly sending = signal(false);
  protected readonly sharedWith = signal<number | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly full = computed(() => this.chosen().length >= MAX_RECIPIENTS);
  protected readonly results = computed(() => {
    const chosenIds = new Set(this.chosen().map(({ id }) => id));
    return (this.found() ?? []).filter(({ id }) => !chosenIds.has(id));
  });

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
    effect((onCleanup) => {
      const text = this.text().trim();
      this.found.set(null);
      if (!text) {
        return;
      }
      const timer = setTimeout(() => void this.search(text), TYPING_PAUSE_MS);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected choose(recipient: Recipient): void {
    if (!this.full()) {
      this.chosen.update((chosen) => [...chosen, recipient]);
    }
  }

  protected drop(id: string): void {
    this.chosen.update((chosen) => chosen.filter((recipient) => recipient.id !== id));
  }

  protected close(): void {
    if (!this.sending()) {
      this.dialog().nativeElement.close();
    }
  }

  protected async share(): Promise<void> {
    this.sending.set(true);
    this.errorMessage.set(null);
    try {
      const recipientIds = this.chosen().map(({ id }) => id);
      this.sharedWith.set(
        await this.shareRecipe.execute({ recipeId: this.recipeId(), recipientIds }),
      );
    } catch (error) {
      this.errorMessage.set(error instanceof DomainError ? error.message : SHARE_ERROR);
    }
    this.sending.set(false);
  }

  private async search(text: string): Promise<void> {
    const found = await this.findRecipients.execute(text).catch(() => []);
    if (text === this.text().trim()) {
      this.found.set(found);
    }
  }
}
