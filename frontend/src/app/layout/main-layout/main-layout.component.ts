import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LeadService } from '../../core/services/lead.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandLogoComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <header class="sticky top-0 z-40 bg-[#1B2430] text-white shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <a routerLink="/properties" class="hover:opacity-90 transition-opacity">
              <app-brand-logo theme="dark" size="sm" />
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
                class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors inline-flex items-center gap-1.5"
              >
                <span>Clientes</span>
                @if (newLeadsCount() > 0) {
                  <span class="px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold leading-none">
                    {{ newLeadsCount() }}
                  </span>
                }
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
                  {{ broker.role === 'ADMIN' ? 'Admin' : broker.plan }}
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
export class MainLayoutComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly leadService = inject(LeadService);
  private readonly ui = inject(UiFeedbackService);

  readonly newLeadsCount = signal(0);
  private knownLeadIds = new Set<string>();
  private initialized = false;
  private pollTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.checkLeads();
    this.pollTimer = setInterval(() => this.checkLeads(), 15000);
  }

  ngOnDestroy(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
  }

  private checkLeads(): void {
    if (!this.auth.isAuthenticated()) return;
    this.leadService.list().subscribe({
      next: (leads) => {
        this.newLeadsCount.set(leads.filter((l) => l.stage === 'NEW').length);

        if (this.initialized) {
          for (const lead of leads) {
            if (!this.knownLeadIds.has(lead.id) && lead.source === 'PUBLIC_PORTAL') {
              const ref = lead.propertyCode ? ` (${lead.propertyCode})` : '';
              this.ui.info(`Novo interesse recebido: ${lead.name}${ref}!`);
            }
          }
        }
        this.knownLeadIds = new Set(leads.map((l) => l.id));
        this.initialized = true;
      },
    });
  }
}
