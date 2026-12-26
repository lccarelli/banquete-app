import { Component, inject } from '@angular/core';
import { CurrentSeason } from '@shared/presentation/current-season';

@Component({
  selector: 'app-season-logo',
  template: `
    <img class="logo" src="favicon.png" alt="" width="44" height="44" />
    @if (season?.id === 'navidad') {
      <svg class="gorro-logo" viewBox="8 -56 180 104" aria-hidden="true">
        <g transform="rotate(-10 74 28)">
          <path
            d="M18 30 C20 -10 54 -40 94 -40 C124 -40 152 -28 166 -4 C172 6 174 14 172 22 L160 22 C156 8 144 -2 128 -6 C132 6 134 18 132 30 Z"
            fill="#c8302c"
          />
          <path
            d="M128 -6 C144 -2 156 8 160 22 L172 22 C174 14 172 6 166 -4 C158 -18 144 -28 128 -34 C140 -22 132 -12 128 -6 Z"
            fill="#a8261f"
          />
          <path
            d="M58 -26 C74 -16 82 0 84 20"
            fill="none"
            stroke="#a8261f"
            stroke-width="4"
            stroke-linecap="round"
          />
          <circle cx="20" cy="30" r="12" fill="#ffffff" />
          <circle cx="37" cy="27" r="13" fill="#ffffff" />
          <circle cx="56" cy="26" r="13" fill="#ffffff" />
          <circle cx="75" cy="26" r="13" fill="#ffffff" />
          <circle cx="94" cy="26" r="13" fill="#ffffff" />
          <circle cx="112" cy="27" r="13" fill="#ffffff" />
          <circle cx="128" cy="30" r="12" fill="#ffffff" />
          <circle cx="167" cy="32" r="13" fill="#ffffff" />
          <circle cx="163" cy="28" r="4" fill="#ece8de" />
        </g>
      </svg>
    }
  `,
  host: { class: 'logo-temporada' },
})
export class SeasonLogo {
  protected readonly season = inject(CurrentSeason).season;
}
