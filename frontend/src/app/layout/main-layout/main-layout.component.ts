import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  LucideAngularModule,
  Shield,
  User,
  Users,
} from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { LeadService } from '../../core/services/lead.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandLogoComponent, LucideAngularModule],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <header class="sticky top-0 z-40 bg-[#1B2430] text-white shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <a [routerLink]="auth.isAdmin() ? '/admin/brokers' : '/dashboard'" class="hover:opacity-90 transition-opacity">
              <app-brand-logo theme="dark" size="sm" />
            </a>

            <nav class="hidden sm:flex items-center gap-1 text-sm font-medium">
              @if (auth.isAdmin()) {
                <a
                  routerLink="/admin/brokers"
                  routerLinkActive="bg-[#CFA041] text-white"
                  class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
                >
                  Painel Admin (SaaS)
                </a>
                <a
                  routerLink="/profile"
                  routerLinkActive="bg-[#CFA041] text-white"
                  class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
                >
                  Minha Conta
                </a>
              } @else {
                <a
                  routerLink="/dashboard"
                  routerLinkActive="bg-[#CFA041] text-white"
                  class="px-3 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
                >
                  Início
                </a>
              <a
                routerLink="/properties"
                routerLinkActive="bg-[#CFA041] text-white"
                class="px-3 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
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
                class="px-3 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
              >
                Visitas
              </a>
              <a
                routerLink="/operations"
                routerLinkActive="bg-[#CFA041] text-white"
                class="px-3 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
              >
                Propostas
              </a>
              <a
                routerLink="/finance"
                routerLinkActive="bg-[#CFA041] text-white"
                class="px-3 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
              >
                Financeiro
              </a>
              @if (!auth.broker()?.agencyId && (auth.broker()?.plan === 'ENTERPRISE' || auth.isAdmin())) {
                <a
                  routerLink="/team"
                  routerLinkActive="bg-[#CFA041] text-white"
                  class="px-3 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
                >
                  Equipe
                </a>
              }
              <a
                routerLink="/metrics"
                routerLinkActive="bg-[#CFA041] text-white"
                class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
              >
                Métricas
              </a>
                <a
                  routerLink="/profile"
                  routerLinkActive="bg-[#CFA041] text-white"
                  class="px-3.5 py-2 rounded-sm text-slate-200 hover:bg-white/10 transition-colors"
                >
                  Meu Perfil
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

      <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 pb-24 sm:pb-8">
        <router-outlet />
      </main>

      <!-- Mobile Bottom Navigation Bar -->
      <nav class="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#1B2430] border-t border-white/10 shadow-lg">
        <div class="grid h-16" [class]="auth.isAdmin() ? 'grid-cols-6' : 'grid-cols-5'">
          <a
            routerLink="/properties"
            routerLinkActive="text-[#CFA041]"
            class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
          >
            <lucide-icon [img]="Building2Icon" [size]="18"></lucide-icon>
            <span>Imóveis</span>
          </a>
          <a
            routerLink="/leads"
            routerLinkActive="text-[#CFA041]"
            class="relative flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
          >
            <lucide-icon [img]="UsersIcon" [size]="18"></lucide-icon>
            <span>Clientes</span>
            @if (newLeadsCount() > 0) {
              <span class="absolute top-2 right-3 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-bold leading-none">
                {{ newLeadsCount() }}
              </span>
            }
          </a>
          <a
            routerLink="/visits"
            routerLinkActive="text-[#CFA041]"
            class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
          >
            <lucide-icon [img]="CalendarCheckIcon" [size]="18"></lucide-icon>
            <span>Visitas</span>
          </a>
          <a
            routerLink="/metrics"
            routerLinkActive="text-[#CFA041]"
            class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
          >
            <lucide-icon [img]="BarChart3Icon" [size]="18"></lucide-icon>
            <span>Métricas</span>
          </a>
          <a
            routerLink="/profile"
            routerLinkActive="text-[#CFA041]"
            class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
          >
            <lucide-icon [img]="UserIcon" [size]="18"></lucide-icon>
            <span>Perfil</span>
          </a>
          @if (auth.isAdmin()) {
            <a
              routerLink="/admin/brokers"
              routerLinkActive="text-[#CFA041]"
              class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
            >
              <lucide-icon [img]="ShieldIcon" [size]="18"></lucide-icon>
              <span>Admin</span>
            </a>
          }
        </div>
      </nav>
    </div>
  `,
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly leadService = inject(LeadService);
  private readonly ui = inject(UiFeedbackService);

  readonly Building2Icon = Building2;
  readonly UsersIcon = Users;
  readonly CalendarCheckIcon = CalendarCheck;
  readonly BarChart3Icon = BarChart3;
  readonly UserIcon = User;
  readonly ShieldIcon = Shield;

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
