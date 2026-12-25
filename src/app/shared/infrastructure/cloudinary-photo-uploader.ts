import { PhotoUploader } from './photo-uploader';

export interface CloudinarySettings {
  readonly cloudName: string;
  readonly uploadPreset: string;
}

export class CloudinaryPhotoUploader implements PhotoUploader {
  constructor(
    private readonly settings: CloudinarySettings,
    private readonly send: typeof fetch = (input, init) => fetch(input, init),
  ) {}

  async upload(_path: string, photo: Blob): Promise<string> {
    const form = new FormData();
    form.append('file', photo);
    form.append('upload_preset', this.settings.uploadPreset);
    const response = await this.send(
      `https://api.cloudinary.com/v1_1/${this.settings.cloudName}/image/upload`,
      { method: 'POST', body: form },
    );
    if (!response.ok) {
      throw new Error(`Cloudinary respondió ${response.status}`);
    }
    const { secure_url: url } = (await response.json()) as { secure_url: string };
    return url;
  }
}
