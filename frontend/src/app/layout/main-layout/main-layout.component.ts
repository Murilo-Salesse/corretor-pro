import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ZardBadgeComponent } from '@/shared/components/badge';
import { ZardButtonComponent } from '@/shared/components/button';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ZardButtonComponent, ZardBadgeComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-muted/30">
      <header class="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
        <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <a routerLink="/properties" class="flex items-center gap-2 font-semibold text-lg">
              <span class="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold">
                C
              </span>
              <span>CorretorPro</span>
            </a>

            <nav class="hidden sm:flex items-center gap-1">
              <a
                routerLink="/properties"
                routerLinkActive="bg-accent text-accent-foreground"
                class="px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Imóveis
              </a>
            </nav>
          </div>

          <div class="flex items-center gap-3">
            @if (auth.broker(); as broker) {
              <div class="hidden md:flex items-center gap-2 text-sm">
                <span class="font-medium">{{ broker.name }}</span>
                <z-badge zType="secondary">{{ broker.role === 'ADMIN' ? 'Admin' : 'Corretor' }}</z-badge>
              </div>
            }
            <button z-button zType="outline" zSize="sm" (click)="auth.logout()">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        <router-outlet />
      </main>
    </div>
  `,
})
export class MainLayoutComponent {
  readonly auth = inject(AuthService);
}
