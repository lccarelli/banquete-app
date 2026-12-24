import { TestBed } from '@angular/core/testing';
import { CommentNotYours } from '../domain/comment-not-yours';
import { CommentRepository } from '../domain/comment-repository';
import { InvalidComment } from '../domain/invalid-comment';
import { aComment } from '../testing/a-comment';
import { FixedCurrentCook } from '../testing/fixed-current-cook';
import { InMemoryCommentRepository } from '../testing/in-memory-comment-repository';
import { EditComment } from './edit-comment.use-case';
import { CommentActivity } from './ports/comment-activity';
import { CurrentCook } from './ports/current-cook';
import { WriteComment } from './write-comment.use-case';

describe('comment use cases', () => {
  let repository: InMemoryCommentRepository;
  let commented: string[];

  const configure = (cookId: string) => {
    repository = new InMemoryCommentRepository([aComment()]);
    commented = [];
    const activity = { commented: async (recipeId: string) => void commented.push(recipeId) };
    TestBed.configureTestingModule({
      providers: [
        { provide: CommentRepository, useValue: repository },
        { provide: CommentActivity, useValue: activity },
        { provide: CurrentCook, useValue: new FixedCurrentCook(cookId) },
      ],
    });
  };

  it('writes a trimmed comment', async () => {
    configure('cook-ana');

    const comment = await TestBed.inject(WriteComment).execute({
      recipeId: 'recipe-1',
      text: ' ¡Rica! ',
    });

    expect(comment.text).toBe('¡Rica!');
    expect(repository.comments[0]).toBe(comment);
    expect(commented).toEqual(['recipe-1']);
  });

  it('does not write an empty comment', async () => {
    configure('cook-ana');

    await expect(
      TestBed.inject(WriteComment).execute({ recipeId: 'recipe-1', text: ' ' }),
    ).rejects.toThrow(InvalidComment);
    expect(repository.comments).toHaveLength(1);
  });

  it('saves an edit by the author', async () => {
    configure('cook-ana');

    const edited = await TestBed.inject(EditComment).execute({
      comment: aComment(),
      text: 'Con más sal',
    });

    expect(repository.updated).toEqual([edited]);
  });

  it('saves nothing when the text did not change', async () => {
    configure('cook-ana');
    const comment = aComment();

    await TestBed.inject(EditComment).execute({ comment, text: comment.text });

    expect(repository.updated).toHaveLength(0);
  });

  it('does not save an edit by another cook', async () => {
    configure('cook-juan');

    await expect(
      TestBed.inject(EditComment).execute({ comment: aComment(), text: 'Mía' }),
    ).rejects.toThrow(CommentNotYours);
    expect(repository.updated).toHaveLength(0);
  });
});
