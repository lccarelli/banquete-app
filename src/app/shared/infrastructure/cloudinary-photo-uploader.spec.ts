import { CloudinaryPhotoUploader } from './cloudinary-photo-uploader';

const settings = { cloudName: 'nube', uploadPreset: 'fotos' };
const photo = new Blob(['jpg'], { type: 'image/jpeg' });

describe('CloudinaryPhotoUploader', () => {
  it('uploads the photo with the preset and returns its secure url', async () => {
    const calls: [string, RequestInit][] = [];
    const uploader = new CloudinaryPhotoUploader(settings, async (input, init) => {
      calls.push([input as string, init as RequestInit]);
      return Response.json({ secure_url: 'https://res.cloudinary.com/nube/image/upload/a.jpg' });
    });

    const url = await uploader.upload('cooks/ana/avatar', photo);

    expect(url).toBe('https://res.cloudinary.com/nube/image/upload/a.jpg');
    const [address, init] = calls[0];
    expect(address).toBe('https://api.cloudinary.com/v1_1/nube/image/upload');
    const form = init.body as FormData;
    expect(form.get('upload_preset')).toBe('fotos');
    expect(form.get('file')).toBeInstanceOf(Blob);
  });

  it('fails when Cloudinary rejects the upload', async () => {
    const uploader = new CloudinaryPhotoUploader(
      settings,
      async () => new Response(null, { status: 400 }),
    );

    await expect(uploader.upload('cooks/ana/avatar', photo)).rejects.toThrow('400');
  });
});
