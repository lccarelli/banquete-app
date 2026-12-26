import { Season } from './season';

export const CHRISTMAS: Season = {
  id: 'navidad',
  name: 'Navidad',
  startsOn: { month: 12, day: 15 },
  endsOn: { month: 1, day: 4 },
  keywords: [
    'matambre',
    'vitel',
    'asado',
    'flan',
    'chocotorta',
    'budin',
    'alfajores',
    'lemon',
    'naranja',
    'pionono',
    'turron',
    'rusa',
  ],
  flyer: {
    title: 'La mesa de las fiestas',
    until: 'Hasta el 4 de enero',
    text: 'Platos fríos, algo a la parrilla y los postres que nunca faltan para el 24 y el 31.',
  },
};

export const SEASONS: readonly Season[] = [CHRISTMAS];
