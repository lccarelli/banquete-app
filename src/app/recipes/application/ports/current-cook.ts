import { Remover } from '../../domain/remover';

export abstract class CurrentCook {
  abstract asRemover(): Promise<Remover | null>;
}
