export type BiometryKind = 'face-id' | 'touch-id' | 'fingerprint' | 'face';

export const BIOMETRY_NAMES: Record<BiometryKind, string> = {
  'face-id': 'Face ID',
  'touch-id': 'Touch ID',
  fingerprint: 'tu huella',
  face: 'tu cara',
};

export abstract class Biometrics {
  abstract available(): Promise<BiometryKind | null>;
  abstract verify(reason: string): Promise<boolean>;
}
