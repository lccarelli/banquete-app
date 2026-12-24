import { Injectable, inject } from '@angular/core';
import { CommentActivity } from '@comments/application/ports/comment-activity';
import { NotifyCooks } from '@notifications/application/notify-cooks.use-case';
import { RecipeActivity } from '@recipes/application/ports/recipe-activity';

@Injectable({ providedIn: 'root' })
export class ActivityNotifier implements RecipeActivity, CommentActivity {
  private readonly notifyCooks = inject(NotifyCooks);

  liked(recipeId: string): Promise<void> {
    return this.notifyCooks.execute({ kind: 'like', recipeId });
  }

  shared(recipeId: string, recipientIds: readonly string[]): Promise<void> {
    return this.notifyCooks.execute({ kind: 'share', recipeId, recipientIds });
  }

  commented(recipeId: string, commentId: string): Promise<void> {
    return this.notifyCooks.execute({ kind: 'comment', recipeId, commentId });
  }
}
