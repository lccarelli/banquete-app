import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root', useFactory: () => new QuietCommentActivity() })
export abstract class CommentActivity {
  abstract commented(recipeId: string, commentId: string): Promise<void>;
}

class QuietCommentActivity implements CommentActivity {
  async commented(): Promise<void> {}
}
