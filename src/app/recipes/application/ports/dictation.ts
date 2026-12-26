export class DictationUnavailable extends Error {}

export abstract class Dictation {
  abstract available(): Promise<boolean>;
  abstract listen(heard: (text: string) => void): Promise<string>;
  abstract stop(): Promise<void>;
}
