import { Injectable } from '@angular/core';
import { seasonOn } from '../domain/season';
import { SEASONS } from '../domain/seasons';

@Injectable({ providedIn: 'root' })
export class CurrentSeason {
  readonly season = seasonOn(new Date(), SEASONS);

  constructor() {
    if (this.season) {
      document.documentElement.dataset['temporada'] = this.season.id;
    }
  }
}
