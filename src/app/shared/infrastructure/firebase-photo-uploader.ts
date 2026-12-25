import { Injectable, inject } from '@angular/core';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { FIREBASE_STORAGE } from './firebase';
import { PhotoUploader } from './photo-uploader';

@Injectable()
export class FirebasePhotoUploader implements PhotoUploader {
  private readonly storage = inject(FIREBASE_STORAGE);

  async upload(path: string, photo: Blob): Promise<string> {
    const reference = ref(this.storage, path);
    await uploadBytes(reference, photo, { contentType: photo.type });
    return getDownloadURL(reference);
  }
}
