import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { CurrentCook } from '../application/ports/current-cook';
import { CommentRepository } from '../domain/comment-repository';
import { FirebaseCurrentCook } from './firebase-current-cook';
import { FirestoreCommentRepository } from './firestore-comment-repository';

export function provideComments(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: CommentRepository, useClass: FirestoreCommentRepository },
    { provide: CurrentCook, useClass: FirebaseCurrentCook },
  ]);
}
