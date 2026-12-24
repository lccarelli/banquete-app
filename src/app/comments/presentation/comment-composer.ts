import { Component, ElementRef, inject, input, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Icon } from '@shared/presentation/icon';
import { COMMENT_MAX_LENGTH } from '../domain/comment-text';
import { CommentsStore } from './comments.store';
import { QUICK_REPLIES } from './quick-replies';

const NEAR_LIMIT = 50;

@Component({
  selector: 'app-comment-composer',
  imports: [ReactiveFormsModule, Icon],
  template: `
    <div class="respuestas-rapidas" role="group" aria-label="Respuestas rápidas">
      @for (reply of quickReplies; track reply) {
        <button type="button" class="respuesta-rapida" (click)="pick(reply)">{{ reply }}</button>
      }
    </div>
    <form class="redactor" (submit)="send($event)" novalidate>
      <img class="avatar-comentario" [src]="myAvatarUrl() ?? 'avatar.svg'" alt="Tu foto" />
      <span class="redactor-pildora">
        <textarea
          #field
          class="redactor-campo"
          rows="1"
          [formControl]="text"
          [placeholder]="placeholder()"
          aria-label="Tu comentario"
        ></textarea>
        @if (text.value.trim()) {
          <button
            type="submit"
            class="redactor-enviar"
            aria-label="Comentar"
            [disabled]="store.writing.submitting()"
          >
            <app-icon name="send" [small]="true" />
          </button>
        }
      </span>
    </form>
    @if (text.value.length > maxLength - nearLimit) {
      <span
        class="meta redactor-contador"
        [class.contador-excedido]="text.value.length > maxLength"
      >
        {{ text.value.length }} / {{ maxLength }}
      </span>
    }
  `,
})
export class CommentComposer {
  protected readonly store = inject(CommentsStore);
  private readonly field = viewChild.required<ElementRef<HTMLTextAreaElement>>('field');

  readonly myAvatarUrl = input<string | undefined>();
  readonly placeholder = input('Agregá un comentario');

  protected readonly quickReplies = QUICK_REPLIES;
  protected readonly maxLength = COMMENT_MAX_LENGTH;
  protected readonly nearLimit = NEAR_LIMIT;
  protected readonly text = new FormControl('', { nonNullable: true });

  focus(): void {
    this.field().nativeElement.focus();
  }

  start(draft: string): void {
    this.text.setValue(draft);
    this.focus();
  }

  protected pick(reply: string): void {
    const current = this.text.value.trim();
    this.text.setValue(current ? `${current} ${reply}` : reply);
    this.focus();
  }

  protected async send(event: Event): Promise<void> {
    event.preventDefault();
    if (await this.store.write(this.text.value)) {
      this.text.reset();
    }
  }
}
