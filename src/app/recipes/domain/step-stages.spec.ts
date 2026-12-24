import { toStages } from './step-stages';

describe('toStages', () => {
  it('opens a stage at every step with a title', () => {
    const stages = toStages([
      { title: 'El locro', text: 'Hervir el maíz.', photoUrls: ['https://fotos.test/olla.jpg'] },
      { text: 'Sumar la carne.' },
      { title: 'La salsa', text: 'Calentar el aceite.' },
    ]);

    expect(stages).toEqual([
      {
        title: 'El locro',
        steps: [
          { number: 1, text: 'Hervir el maíz.', photoUrls: ['https://fotos.test/olla.jpg'] },
          { number: 2, text: 'Sumar la carne.', photoUrls: [] },
        ],
      },
      { title: 'La salsa', steps: [{ number: 3, text: 'Calentar el aceite.', photoUrls: [] }] },
    ]);
  });

  it('keeps the steps before the first title in a stage without a name', () => {
    const stages = toStages([
      { text: 'Precalentar el horno.' },
      { title: 'Masa', text: 'Amasar.' },
    ]);

    expect(stages.map((stage) => stage.title)).toEqual([undefined, 'Masa']);
  });

  it('has no stages without steps', () => {
    expect(toStages([])).toEqual([]);
  });
});
