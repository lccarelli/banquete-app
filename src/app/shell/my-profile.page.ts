import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrentSession } from '@identity/application/current-session';
import { LatestRecipes } from '@recipes/presentation/latest-recipes';
import { RecipeBoard } from '@recipes/presentation/recipe-board';
import { Icon } from '@shared/presentation/icon';
import { RecipeSources } from './recipe-sources';

@Component({
  selector: 'app-my-profile-page',
  imports: [RouterLink, Icon, LatestRecipes, RecipeBoard],
  template: `
    <section class="pagina-ancha">
      @if (cook(); as me) {
        <header class="perfil-cabecera">
          <h1 class="titulo">Mi perfil</h1>
          <div class="perfil-resumen">
            <img
              class="avatar-perfil"
              [src]="me.avatarUrl ?? 'avatar.svg'"
              [alt]="'Foto de ' + me.username"
            />
            <div class="min-w-0">
              <p class="perfil-nombre">{{ me.displayName }}</p>
              <p class="texto-suave">&#64;{{ me.username }}</p>
            </div>
            <a
              class="boton-icono boton-icono-editar"
              routerLink="/account/edit"
              title="Editar mi perfil"
            >
              <app-icon name="pencil" />
              <span class="texto-oculto">Editar mi perfil</span>
            </a>
          </div>
        </header>

        @if (me.bio) {
          <dl class="perfil-datos">
            <div>
              <dt class="etiqueta-seccion">Descripción</dt>
              <dd class="nota mt-1 whitespace-pre-line">{{ me.bio }}</dd>
            </div>
          </dl>
        }

        <div class="plantilla">
          <app-latest-recipes title="Mis últimas publicaciones" [source]="sources.mine()" />
          <div class="tableros">
            <app-recipe-board
              link="/account/recipes"
              title="Mis publicaciones"
              detail="Ver todas"
              [source]="sources.mine()"
            />
            <app-recipe-board
              link="/account/saved"
              title="Guardadas"
              detail="Tus favoritas"
              [source]="sources.saved()"
            />
          </div>
        </div>
      }
    </section>
  `,
})
export class MyProfilePage {
  protected readonly sources = inject(RecipeSources);
  protected readonly cook = inject(CurrentSession).cook;
}
