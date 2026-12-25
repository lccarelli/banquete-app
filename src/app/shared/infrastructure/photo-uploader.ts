export abstract class PhotoUploader {
  abstract upload(path: string, photo: Blob): Promise<string>;
}
