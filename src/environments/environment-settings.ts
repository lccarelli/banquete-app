import { CloudinarySettings } from '@shared/infrastructure/cloudinary-photo-uploader';
import { FirebaseSettings } from '@shared/infrastructure/firebase';

export interface EnvironmentSettings {
  readonly firebase: FirebaseSettings;
  readonly cloudinary?: CloudinarySettings;
}
