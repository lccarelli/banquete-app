import { Pipe, PipeTransform } from '@angular/core';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;
const NOW_THRESHOLD = 45 * SECOND;

const UNITS: readonly [number, number, Intl.RelativeTimeFormatUnit][] = [
  [HOUR, MINUTE, 'minute'],
  [DAY, HOUR, 'hour'],
  [WEEK, DAY, 'day'],
  [MONTH, WEEK, 'week'],
  [YEAR, MONTH, 'month'],
  [Infinity, YEAR, 'year'],
];

@Pipe({ name: 'relativeDate' })
export class RelativeDatePipe implements PipeTransform {
  private readonly format = new Intl.RelativeTimeFormat('es-AR', { numeric: 'auto' });

  transform(date: Date | null | undefined, now = Date.now()): string {
    if (!date) {
      return '';
    }
    const elapsed = Math.max(0, now - date.getTime());
    if (elapsed < NOW_THRESHOLD) {
      return this.format.format(0, 'second');
    }
    const [, size, unit] = UNITS.find(([limit]) => elapsed < limit)!;
    return this.format.format(-Math.max(1, Math.floor(elapsed / size)), unit);
  }
}
