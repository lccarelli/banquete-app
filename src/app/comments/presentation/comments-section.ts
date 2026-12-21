import { Component, OnInit, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IonButton, IonNote, IonSpinner, IonTextarea } from '@ionic/angular';
import { COMMENT_MAX_LENGTH } from '../domain/comment-text';
import { CommentItem } from './comment-item';
import { CommentsStore } from './comments.store';

@Component({
  selector: 'app-comments-section',
  imports: [ReactiveFormsModule, IonTextarea, IonButton, IonNote, IonSpinner, CommentItem],
  providers: [CommentsStore],
  templateUrl: './comments-section.html',
  styleUrl: './comments.scss',
})
export class CommentsSection implements OnInit {
  protected readonly store = inject(CommentsStore);

  readonly recipeId = input.required<string>();

  protected readonly maxLength = COMMENT_MAX_LENGTH;
  protected readonly form = new FormGroup({ text: new FormControl('', { nonNullable: true }) });

  ngOnInit(): void {
    void this.store.open(this.recipeId());
  }

  protected async send(): Promise<void> {
    if (await this.store.write(this.form.controls.text.value)) {
      this.form.reset();
    }
  }
}
