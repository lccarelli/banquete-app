export interface MonthDay {
  readonly month: number;
  readonly day: number;
}

export interface Season {
  readonly id: string;
  readonly name: string;
  readonly startsOn: MonthDay;
  readonly endsOn: MonthDay;
  readonly keywords: readonly string[];
  readonly flyer: {
    readonly title: string;
    readonly until: string;
    readonly text: string;
  };
}

const dayOfYear = ({ month, day }: MonthDay) => month * 100 + day;

export function isWithin(season: Season, date: Date): boolean {
  const today = dayOfYear({ month: date.getMonth() + 1, day: date.getDate() });
  const start = dayOfYear(season.startsOn);
  const end = dayOfYear(season.endsOn);
  return start <= end ? today >= start && today <= end : today >= start || today <= end;
}

export function seasonOn(date: Date, seasons: readonly Season[]): Season | null {
  return seasons.find((season) => isWithin(season, date)) ?? null;
}
