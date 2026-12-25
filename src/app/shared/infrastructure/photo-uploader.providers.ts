import { Provider } from '@angular/core';
import { CloudinaryPhotoUploader, CloudinarySettings } from './cloudinary-photo-uploader';
import { FirebasePhotoUploader } from './firebase-photo-uploader';
import { PhotoUploader } from './photo-uploader';

export function providePhotoUploader(cloudinary?: CloudinarySettings): Provider {
  return cloudinary
    ? { provide: PhotoUploader, useValue: new CloudinaryPhotoUploader(cloudinary) }
    : { provide: PhotoUploader, useClass: FirebasePhotoUploader };
}
