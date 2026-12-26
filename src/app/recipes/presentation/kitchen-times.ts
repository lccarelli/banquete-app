const TIME = /(?<![\d.,])(\d+(?:[.,]\d+)?) ?(horas?|hs?|minutos?|min)\b/gi;
const ISO_DURATION = /^P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?/i;

export function timesIn(text: string): number[] {
  return [...text.matchAll(TIME)].map(([, amount, unit]) => {
    const value = Number(amount.replace(',', '.'));
    return Math.round(unit.toLowerCase().startsWith('h') ? value * 60 : value);
  });
}

export function durationMinutes(iso: string): number | null {
  const match = ISO_DURATION.exec(iso.trim());
  if (!match) {
    return null;
  }
  const minutes = Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
  return minutes > 0 ? minutes : null;
}

export function timerText(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
}
