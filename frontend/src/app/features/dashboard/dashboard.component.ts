import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Eye, LucideAngularModule } from 'lucide-angular';
import { DashboardData } from '../../core/models/finance.models';
import { AuthService } from '../../core/services/auth.service';
import { FinanceService } from '../../core/services/finance.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, LucideAngularModule],
  template: `
    <div class="space-y-6 animate-fade-up">
      <!-- Greeting & Quick Actions -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">
            Olá, <span class="font-semibold">{{ firstName() }}</span>
          </h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">Resumo geral da sua carteira, leads, visitas e comissões</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <a
            routerLink="/properties/new"
            class="px-4 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            + Novo Imóvel
          </a>
          @if (auth.broker(); as broker) {
            <a
              [routerLink]="['/corretor', broker.slug || broker.id]"
              target="_blank"
              class="px-4 py-2.5 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Ver meu portal ↗
            </a>
          }
        </div>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="bg-white border border-slate-200 rounded-sm h-28 animate-pulse"></div>
          }
        </div>
      } @else if (data(); as d) {
        <!-- KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a routerLink="/properties" class="bg-white border border-slate-200 hover:border-[#CFA041] rounded-sm p-5 shadow-xs transition-colors block">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Imóveis Ativos</div>
            <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ d.activePropertiesCount }}</div>
            <div class="text-[11px] text-slate-400 mt-1">
              {{ d.totalPropertiesCount }} cadastrado(s) · {{ d.totalViews }} visualização(ões)
            </div>
          </a>

          <a routerLink="/leads" class="bg-white border border-slate-200 hover:border-[#CFA041] rounded-sm p-5 shadow-xs transition-colors block">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Novos Leads</div>
            <div class="text-2xl font-bold text-[#CFA041] mt-1">{{ d.newLeadsCount }}</div>
            <div class="text-[11px] text-slate-400 mt-1">{{ d.activeLeadsCount }} cliente(s) ativo(s) no funil</div>
          </a>

          <a routerLink="/visits" class="bg-white border border-slate-200 hover:border-[#CFA041] rounded-sm p-5 shadow-xs transition-colors block">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Próximas Visitas</div>
            <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ d.scheduledVisitsCount }}</div>
            <div class="text-[11px] text-slate-400 mt-1">Agendadas na sua agenda</div>
          </a>

          <a routerLink="/finance" class="bg-white border border-slate-200 hover:border-[#CFA041] rounded-sm p-5 shadow-xs transition-colors block">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Comissões no Mês</div>
            <div class="text-2xl font-bold text-emerald-700 mt-1">
              {{ d.monthReceivedCommission | currency:'BRL':'symbol':'1.0-0' }}
            </div>
            <div class="text-[11px] text-slate-400 mt-1">
              A receber: {{ d.totalPendingCommission | currency:'BRL':'symbol':'1.0-0' }}
            </div>
          </a>
        </div>

        <!-- Main 2-column grid: Top Viewed Properties + Upcoming Visits -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Top Viewed Properties -->
          <div class="lg:col-span-7 bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Imóveis Mais Vistos</h2>
                <p class="text-[11px] text-slate-400">Ranking real de visualizações no seu portal público</p>
              </div>
              <a routerLink="/properties" class="text-xs font-semibold text-[#CFA041] hover:underline">Ver todos →</a>
            </div>

            @if (d.topViewedProperties.length === 0) {
              <div class="p-8 text-center text-sm text-slate-500">
                Cadastre seu primeiro imóvel para acompanhar as visualizações aqui.
              </div>
            } @else {
              <div class="divide-y divide-slate-100">
                @for (item of d.topViewedProperties; track item.id) {
                  <a
                    [routerLink]="['/properties', item.id, 'edit']"
                    class="p-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div class="flex items-center gap-3.5 min-w-0">
                      <div class="w-16 h-12 rounded-sm bg-slate-100 overflow-hidden shrink-0">
                        @if (item.coverPhotoUrl) {
                          <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover" />
                        }
                      </div>
                      <div class="min-w-0">
                        <div class="text-sm font-semibold text-[#1B2430] truncate">{{ item.title }}</div>
                        <div class="text-xs text-slate-500 truncate">
                          {{ item.code }} · {{ item.neighborhood ? item.neighborhood + ', ' : '' }}{{ item.city }}
                        </div>
                      </div>
                    </div>

                    <div class="text-right shrink-0">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#F6F7F9] border border-slate-200 text-xs font-semibold text-[#1B2430]">
                        <lucide-icon [img]="Eye" class="w-3.5 h-3.5 text-slate-500" />
                        {{ item.viewsCount }}
                      </span>
                    </div>
                  </a>
                }
              </div>
            }
          </div>

          <!-- Upcoming Visits -->
          <div class="lg:col-span-5 bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Próximas Visitas</h2>
                <p class="text-[11px] text-slate-400">Agenda de compromissos confirmados</p>
              </div>
              <a routerLink="/visits" class="text-xs font-semibold text-[#CFA041] hover:underline">Ver agenda →</a>
            </div>

            @if (d.upcomingVisits.length === 0) {
              <div class="p-8 text-center text-sm text-slate-500 space-y-2">
                <p>Nenhuma visita agendada nos próximos dias.</p>
                <a routerLink="/visits" class="inline-block text-xs font-semibold text-[#CFA041] hover:underline">
                  + Agendar visita
                </a>
              </div>
            } @else {
              <div class="divide-y divide-slate-100">
                @for (v of d.upcomingVisits; track v.id) {
                  <div class="p-4 sm:px-5 space-y-1">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-sm font-semibold text-[#1B2430] truncate">{{ v.visitorName }}</span>
                      <span class="text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-amber-50 text-amber-800 shrink-0">
                        {{ v.scheduledAt | date:'dd/MM · HH:mm' }}
                      </span>
                    </div>
                    <div class="text-xs text-slate-500 truncate">{{ v.propertyTitle }} ({{ v.propertyCode }})</div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly financeService = inject(FinanceService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  readonly Eye = Eye;

  readonly data = signal<DashboardData | null>(null);
  readonly loading = signal(true);

  firstName(): string {
    const name = this.auth.broker()?.name || 'Corretor';
    return name.split(' ')[0];
  }

  ngOnInit(): void {
    if (this.auth.isAdmin()) {
      this.router.navigateByUrl('/admin/brokers');
      return;
    }
    this.financeService.getDashboard().subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
