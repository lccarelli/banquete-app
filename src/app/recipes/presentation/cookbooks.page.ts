import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DomainError } from '@shared/domain/domain-error';
import { Icon } from '@shared/presentation/icon';
import { CreateCookbook } from '../application/create-cookbook.use-case';
import { GetMyCookbooks } from '../application/get-my-cookbooks.use-case';
import { COOKBOOK_ABOUT_MAX_LENGTH, COOKBOOK_NAME_MAX_LENGTH, Cookbook } from '../domain/cookbook';
import { recipeCountText } from './cookbook-texts';
import { SavedTabs } from './saved-tabs';

const CREATE_ERROR = 'No pudimos crear el recetario.';

@Component({
  selector: 'app-cookbooks-page',
  imports: [FormsModule, RouterLink, Icon, SavedTabs],
  templateUrl: './cookbooks.page.html',
})
export class CookbooksPage implements OnInit {
  private readonly getMyCookbooks = inject(GetMyCookbooks);
  private readonly createCookbook = inject(CreateCookbook);
  private readonly router = inject(Router);

  protected readonly nameMax = COOKBOOK_NAME_MAX_LENGTH;
  protected readonly aboutMax = COOKBOOK_ABOUT_MAX_LENGTH;
  protected readonly countText = recipeCountText;
  protected readonly cookbooks = signal<readonly Cookbook[] | null>(null);
  protected readonly failed = signal(false);
  protected readonly creating = signal(false);
  protected readonly sending = signal(false);
  protected readonly createError = signal<string | null>(null);
  protected readonly name = signal('');
  protected readonly about = signal('');

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    this.failed.set(false);
    try {
      this.cookbooks.set(await this.getMyCookbooks.execute());
    } catch {
      this.failed.set(true);
    }
  }

  protected async create(): Promise<void> {
    this.sending.set(true);
    this.createError.set(null);
    try {
      const id = await this.createCookbook.execute({ name: this.name(), about: this.about() });
      await this.router.navigate(['/account/saved/cookbooks', id]);
    } catch (error) {
      this.createError.set(error instanceof DomainError ? error.message : CREATE_ERROR);
    }
    this.sending.set(false);
  }
}
