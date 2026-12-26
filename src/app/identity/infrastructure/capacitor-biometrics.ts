import { Injectable } from '@angular/core';
import { BiometricAuth, BiometryType } from '@aparajita/capacitor-biometric-auth';
import { Capacitor } from '@capacitor/core';
import { Biometrics, BiometryKind } from '../application/ports/biometrics';

const KINDS: Partial<Record<BiometryType, BiometryKind>> = {
  [BiometryType.faceId]: 'face-id',
  [BiometryType.touchId]: 'touch-id',
  [BiometryType.fingerprintAuthentication]: 'fingerprint',
  [BiometryType.faceAuthentication]: 'face',
};

@Injectable()
export class CapacitorBiometrics implements Biometrics {
  async available(): Promise<BiometryKind | null> {
    if (!Capacitor.isNativePlatform()) {
      return null;
    }
    const { isAvailable, biometryType } = await BiometricAuth.checkBiometry();
    return isAvailable ? (KINDS[biometryType] ?? null) : null;
  }

  async verify(reason: string): Promise<boolean> {
    try {
      await BiometricAuth.authenticate({
        reason,
        cancelTitle: 'Cancelar',
        allowDeviceCredential: true,
        androidTitle: 'Banquete',
        androidSubtitle: reason,
      });
      return true;
    } catch {
      return false;
    }
  }
}
