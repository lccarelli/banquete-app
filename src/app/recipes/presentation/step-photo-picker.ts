import { Component, DestroyRef, inject, input, model, signal } from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { SelectedPhoto, pickPhotos, release } from './photo-picker';

@Component({
  selector: 'app-step-photo-picker',
  imports: [Icon],
  template: `
    @if (photos().length) {
      <div class="paso-foto">
        @for (photo of photos(); track photo.previewUrl; let n = $index) {
          <span class="paso-foto-item">
            <img
              class="paso-foto-vista"
              [src]="photo.previewUrl"
              [alt]="'Foto ' + (n + 1) + ' del paso ' + step()"
            />
            <button
              type="button"
              class="paso-foto-quitar"
              [attr.aria-label]="'Quitar la foto ' + (n + 1) + ' del paso ' + step()"
              (click)="remove(photo)"
            >
              <app-icon name="close" [small]="true" />
            </button>
          </span>
        }
      </div>
    }
    @if (room() > 0) {
      <label class="paso-foto-boton">
        <app-icon name="plus" [small]="true" />
        {{ photos().length ? 'Otra foto' : 'Foto del paso' }}
        <input
          #files
          class="archivo-oculto"
          type="file"
          accept="image/*"
          multiple
          [attr.aria-label]="'Agregar fotos al paso ' + step()"
          (change)="add(files)"
        />
      </label>
    }
    @if (preparing()) {
      <p class="meta" role="status">Preparando la foto…</p>
    }
  `,
  host: { class: 'paso-fotos-campo' },
})
export class StepPhotoPicker {
  readonly photos = model<readonly SelectedPhoto[]>([]);
  readonly step = input.required<number>();
  readonly room = input.required<number>();

  protected readonly preparing = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.photos().forEach(release));
  }

  protected async add(input: HTMLInputElement): Promise<void> {
    this.preparing.set(true);
    const picked = await pickPhotos(input, this.room());
    this.preparing.set(false);
    this.photos.update((photos) => [...photos, ...picked]);
  }

  protected remove(removed: SelectedPhoto): void {
    release(removed);
    this.photos.update((photos) => photos.filter((photo) => photo !== removed));
  }
}
