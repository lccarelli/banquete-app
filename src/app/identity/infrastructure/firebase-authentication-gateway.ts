import { Injectable, inject } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { FIREBASE_AUTH } from '@shared/infrastructure/firebase';
import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { Cook, CookProfile } from '../domain/cook';
import { FirestoreCooks } from './firestore-cooks';
import { toDomainError } from './to-domain-error';

@Injectable()
export class FirebaseAuthenticationGateway implements AuthenticationGateway {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly cooks = inject(FirestoreCooks);

  async signIn(email: string, password: string): Promise<Cook> {
    try {
      const { user } = await signInWithEmailAndPassword(this.auth, email, password);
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

  signOut(): Promise<void> {
    return signOut(this.auth);
  }

  async restore(): Promise<Cook | null> {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;
    return user ? this.cooks.find(user.uid) : null;
  }
}
