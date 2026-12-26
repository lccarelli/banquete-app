import { Injectable, inject } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  sendPasswordResetEmail,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { httpsCallable } from 'firebase/functions';
import { FIREBASE_AUTH, FIREBASE_FUNCTIONS } from '@shared/infrastructure/firebase';
import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { Cook, CookProfile } from '../domain/cook';
import { EmailRequired } from '../domain/email-required';
import { FirestoreCooks } from './firestore-cooks';
import { toDomainError } from './to-domain-error';

@Injectable()
export class FirebaseAuthenticationGateway implements AuthenticationGateway {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly cooks = inject(FirestoreCooks);
  private readonly functions = inject(FIREBASE_FUNCTIONS, { optional: true });

  async signIn(emailOrUsername: string, password: string): Promise<Cook> {
    try {
      const { user } = emailOrUsername.includes('@')
        ? await signInWithEmailAndPassword(this.auth, emailOrUsername, password)
        : await this.signInWithUsername(emailOrUsername, password);
      return await this.cooks.find(user.uid);
    } catch (error) {
      throw toDomainError(error);
    }
  }

  async signUp(email: string, password: string, profile: CookProfile): Promise<Cook> {
    const { user } = await createUserWithEmailAndPassword(this.auth, email, password).catch(
      (error: unknown) => Promise.reject(toDomainError(error)),
    );
    try {
      return await this.cooks.create(user.uid, profile);
    } catch (error) {
      await deleteUser(user);
      throw error;
    }
  }

  private async signInWithUsername(username: string, password: string) {
    if (!this.functions) {
      throw new EmailRequired();
    }
    const signIn = httpsCallable<{ username: string; password: string }, { token: string }>(
      this.functions,
      'signInWithUsername',
    );
    const { data } = await signIn({ username, password });
    return signInWithCustomToken(this.auth, data.token);
  }

  async sendPasswordReset(email: string): Promise<void> {
    this.auth.languageCode = 'es';
    try {
      await sendPasswordResetEmail(this.auth, email);
    } catch (error) {
      if (!(error instanceof FirebaseError && error.code === 'auth/user-not-found')) {
        throw toDomainError(error);
      }
    }
  }

  signOut(): Promise<void> {
    return signOut(this.auth);
  }

  async restore(): Promise<Cook | null> {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;
    return user ? this.cooks.find(user.uid) : null;
  }
}
