import { Cook } from './cook';

export interface Session {
  readonly token: string;
  readonly cook: Cook;
}
