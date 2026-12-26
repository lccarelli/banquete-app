import { durationMinutes, timerText, timesIn } from './kitchen-times';

describe('kitchen times', () => {
  it('finds the times written in a step', () => {
    expect(timesIn('Hervir 10 minutos y hornear 1,5 horas')).toEqual([10, 90]);
    expect(timesIn('Mezclar bien')).toEqual([]);
  });

  it('reads an ISO duration', () => {
    expect(durationMinutes('PT1H30M')).toBe(90);
    expect(durationMinutes('PT45M')).toBe(45);
    expect(durationMinutes('nada')).toBeNull();
  });

  it('writes a timer', () => {
    expect(timerText(10)).toBe('10 min');
    expect(timerText(90)).toBe('1 h 30 min');
  });
});
