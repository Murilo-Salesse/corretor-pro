import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArrowLeft, Compass, Home, LucideAngularModule } from 'lucide-angular';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, BrandLogoComponent],
  styles: [
    `
      @keyframes floatSlow {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }
      @keyframes pulseRing {
        0%, 100% { transform: scale(1); opacity: 0.35; }
        50% { transform: scale(1.08); opacity: 0.15; }
      }
      .animate-float-slow {
        animation: floatSlow 4.5s ease-in-out infinite;
      }
      .animate-pulse-ring {
        animation: pulseRing 3.5s ease-in-out infinite;
      }
    `,
  ],
  template: `
    <div class="min-h-screen bg-[#F6F7F9] flex flex-col justify-between">
      <header class="bg-[#1B2430] py-4 px-6">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
          <a routerLink="/" class="hover:opacity-90 transition-opacity">
            <app-brand-logo theme="dark" size="sm" />
          </a>
          <a routerLink="/login" class="text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-[#CFA041] transition-colors">
            Acessar Kaza →
          </a>
        </div>
      </header>

      <main class="flex-1 flex items-center justify-center px-4 py-16">
        <div class="max-w-lg w-full text-center space-y-6 animate-fade-up">
          <!-- Animated 404 Architectural Emblem -->
          <div class="relative inline-flex items-center justify-center">
            <div class="absolute w-40 h-40 rounded-full border-2 border-[#CFA041]/40 animate-pulse-ring"></div>
            <div class="relative w-32 h-32 rounded-2xl bg-[#1B2430] text-[#CFA041] shadow-xl flex flex-col items-center justify-center animate-float-slow border-b-4 border-[#CFA041]">
              <lucide-icon [img]="Compass" class="w-8 h-8 mb-1 opacity-90" />
              <span class="text-3xl font-extrabold tracking-tight text-white">404</span>
            </div>
          </div>

          <div class="space-y-2">
            <span class="inline-block px-3 py-1 rounded-full bg-amber-100 text-[#9c7422] text-[11px] font-bold uppercase tracking-widest">
              Endereço não encontrado
            </span>
            <h1 class="text-2xl sm:text-3xl font-semibold text-[#1B2430]">
              Este imóvel ou página não está neste endereço
            </h1>
            <p class="text-sm text-slate-500 leading-relaxed">
              O link pode ter sido alterado, removido ou digitado incorretamente. Volte para a página inicial para continuar navegando.
            </p>
          </div>

          <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              (click)="goBack()"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm border border-slate-300 bg-white hover:border-[#1B2430] text-[#1B2430] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <lucide-icon [img]="ArrowLeft" class="w-4 h-4" />
              Voltar
            </button>
            <a
              routerLink="/"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <lucide-icon [img]="Home" class="w-4 h-4" />
              Ir para o Início
            </a>
          </div>
        </div>
      </main>

      <footer class="py-5 text-center text-xs text-slate-400">
        © 2026 Kaza · Plataforma Imobiliária
      </footer>
    </div>
  `,
})
export class NotFoundComponent {
  private readonly location = inject(Location);
  readonly Compass = Compass;
  readonly Home = Home;
  readonly ArrowLeft = ArrowLeft;

  goBack(): void {
    this.location.back();
  }
}
