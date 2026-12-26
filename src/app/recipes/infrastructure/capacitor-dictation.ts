import { Injectable } from '@angular/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { Capacitor } from '@capacitor/core';
import { Dictation, DictationUnavailable } from '../application/ports/dictation';

const LANGUAGE = 'es-AR';

@Injectable()
export class CapacitorDictation implements Dictation {
  async available(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return false;
    }
    const { available } = await SpeechRecognition.available().catch(() => ({ available: false }));
    return available;
  }

  async listen(heard: (text: string) => void): Promise<string> {
    const { speechRecognition } = await SpeechRecognition.requestPermissions();
    if (speechRecognition !== 'granted') {
      throw new DictationUnavailable('Necesitamos permiso para usar el micrófono');
    }
    let phrase = '';
    const partial = await SpeechRecognition.addListener('partialResults', ({ matches }) => {
      phrase = matches[0] ?? phrase;
      heard(phrase);
    });
    let stopped = (): void => undefined;
    const finished = new Promise<void>((resolve) => (stopped = resolve));
    const state = await SpeechRecognition.addListener('listeningState', ({ status }) => {
      if (status === 'stopped') {
        stopped();
      }
    });
    try {
      await SpeechRecognition.start({ language: LANGUAGE, partialResults: true, popup: false });
      await finished;
      return phrase;
    } finally {
      await Promise.all([partial.remove(), state.remove()]);
    }
  }

  async stop(): Promise<void> {
    await SpeechRecognition.stop().catch(() => undefined);
  }
}
