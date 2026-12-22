import { Injectable, inject } from '@angular/core';
import { doc, getDoc, runTransaction, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { searchPrefixes } from '@shared/domain/search-terms';
import { FIREBASE_STORAGE, FIRESTORE } from '@shared/infrastructure/firebase';
import { Cook, CookId, CookProfile, PublicProfile } from '../domain/cook';
import { CookDirectory, EditableProfile } from '../domain/cook-directory';
import { ProfileChanges } from '../domain/profile-changes';
import { Username } from '../domain/username';
import { UsernameTaken } from '../domain/username-taken';
import { CookDocument, UsernameDocument } from './cook-document';

@Injectable({ providedIn: 'root' })
export class FirestoreCooks implements CookDirectory {
  private readonly firestore = inject(FIRESTORE);
  private readonly storage = inject(FIREBASE_STORAGE);

  async find(id: string): Promise<Cook> {
    const snapshot = await getDoc(doc(this.firestore, 'cooks', id));
    const document = snapshot.data() as CookDocument;
    return { ...document, id: id as CookId, username: document.username as Username };
  }

  async findByUsername(username: Username): Promise<PublicProfile | null> {
    const claim = await getDoc(doc(this.firestore, 'usernames', username));
    if (!claim.exists()) {
      return null;
    }
    const cook = await this.find((claim.data() as UsernameDocument).cookId);
    return {
      id: cook.id,
      username: cook.username,
      displayName: cook.displayName,
      bio: cook.bio,
      avatarUrl: cook.avatarUrl,
    };
  }

  async update(id: CookId, changes: ProfileChanges): Promise<EditableProfile> {
    const avatarUrl = changes.avatar ? await this.uploadAvatar(id, changes.avatar) : undefined;
    const updated: EditableProfile = {
      displayName: changes.displayName,
      bio: changes.bio,
      avatarUrl,
    };
    const { username } = await this.find(id);
    await updateDoc(doc(this.firestore, 'cooks', id), {
      ...updated,
      searchPrefixes: searchPrefixes([username, changes.displayName]),
    });
    return updated;
  }

  private async uploadAvatar(id: string, avatar: Blob): Promise<string> {
    const reference = ref(this.storage, `cooks/${id}/avatar`);
    await uploadBytes(reference, avatar, { contentType: avatar.type });
    return getDownloadURL(reference);
  }

  async create(id: string, profile: CookProfile): Promise<Cook> {
    const cook: CookDocument = {
      ...profile,
      role: 'cook',
      searchPrefixes: searchPrefixes([profile.username, profile.displayName]),
    };
    const usernameRef = doc(this.firestore, 'usernames', profile.username);
    await runTransaction(this.firestore, async (transaction) => {
      if ((await transaction.get(usernameRef)).exists()) {
        throw new UsernameTaken();
      }
      const claim: UsernameDocument = { cookId: id };
      transaction.set(usernameRef, claim);
      transaction.set(doc(this.firestore, 'cooks', id), cook);
    });
    return { ...profile, id: id as CookId, role: cook.role };
  }
}
