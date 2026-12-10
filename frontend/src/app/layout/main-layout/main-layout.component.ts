import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <header class="sticky top-0 z-40 bg-[#1B2430] text-white shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <a routerLink="/properties" class="flex items-center gap-2 bg-white px-3 py-1.5 rounded-sm">
              <svg class="w-5 h-5 text-[#CFA041]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
              </svg>
              <span class="text-sm font-extrabold tracking-wide text-[#1B2430]">
                CORRETOR<span class="text-[#CFA041]">PRO</span>
              </span>
            </a>

            <nav class="hidden sm:flex items-center gap-1 text-sm font-medium">
              <a
                routerLink="/properties"
                routerLinkActive="bg-[#CFA041] text-white"
                class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
              >
                Imóveis
              </a>
              <a
                routerLink="/leads"
                routerLinkActive="bg-[#CFA041] text-white"
                class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
              >
                Clientes
              </a>
              <a
                routerLink="/visits"
                routerLinkActive="bg-[#CFA041] text-white"
                class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
              >
                Visitas
              </a>
              <a
                routerLink="/profile"
                routerLinkActive="bg-[#CFA041] text-white"
                class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
              >
                Meu Perfil
              </a>
              @if (auth.isAdmin()) {
                <a
                  routerLink="/admin/brokers"
                  routerLinkActive="bg-[#CFA041] text-white"
                  class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
                >
                  Admin
                </a>
              }
            </nav>
          </div>

          <div class="flex items-center gap-3">
            @if (auth.broker(); as broker) {
              <div class="hidden md:flex items-center gap-2 text-sm">
                <span class="font-medium text-white">{{ broker.name }}</span>
                <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold uppercase tracking-wider bg-white/10 text-[#CFA041]">
                  {{ broker.role === 'ADMIN' ? 'Admin' : 'Corretor' }}
                </span>
              </div>
            }
            <button
              type="button"
              (click)="auth.logout()"
              class="px-3.5 py-1.5 rounded-sm border border-white/25 hover:bg-white hover:text-[#1B2430] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <router-outlet />
      </main>
    </div>
  `,
})
export class MainLayoutComponent {
  readonly auth = inject(AuthService);
}
