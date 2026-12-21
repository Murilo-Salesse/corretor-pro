import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  AlertTriangle,
  Eye,
  Flame,
  LucideAngularModule,
  MessageCircle,
  TrendingUp,
} from 'lucide-angular';
import { DashboardData } from '../../core/models/finance.models';
import { LEAD_STAGE_LABELS, Lead, LeadStage } from '../../core/models/lead.models';
import { Visit } from '../../core/models/visit.models';
import { AuthService } from '../../core/services/auth.service';
import { FinanceService } from '../../core/services/finance.service';
import { LeadService } from '../../core/services/lead.service';
import { VisitService } from '../../core/services/visit.service';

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

      <!-- Profile Onboarding Checklist Banner -->
      @if (missingProfileFields().length > 0 && !auth.isAdmin()) {
        <div class="bg-amber-50/80 border border-amber-200 rounded-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-1.5">
            <div class="text-xs font-bold uppercase tracking-wider text-amber-800">
              Complete seu perfil para deixar seu portal 100% pronto
            </div>
            <p class="text-xs text-slate-700">
              Ainda faltam algumas informações importantes no seu perfil:
              <strong class="text-[#1B2430]">{{ missingProfileFields().join(', ') }}</strong>.
            </p>
          </div>
          <a
            routerLink="/profile"
            class="shrink-0 px-4 py-2 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider transition-colors text-center"
          >
            Completar Perfil →
          </a>
        </div>
      }

      @if (loading()) {
        <div class="space-y-6 animate-pulse">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            @for (n of [1, 2, 3, 4]; track n) {
              <div class="bg-white border border-slate-200 rounded-sm p-5 space-y-3">
                <div class="h-3 w-24 bg-slate-200 rounded"></div>
                <div class="h-7 w-16 bg-slate-200 rounded"></div>
                <div class="h-3 w-36 bg-slate-100 rounded"></div>
              </div>
            }
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-6 bg-white border border-slate-200 rounded-sm p-5 space-y-3">
              <div class="h-4 w-40 bg-slate-200 rounded"></div>
              <div class="h-9 w-full bg-slate-200 rounded"></div>
              <div class="h-9 w-5/6 bg-slate-200 rounded"></div>
              <div class="h-9 w-4/6 bg-slate-200 rounded"></div>
              <div class="h-9 w-3/6 bg-slate-100 rounded"></div>
            </div>
            <div class="lg:col-span-6 bg-white border border-slate-200 rounded-sm p-5 space-y-3">
              <div class="h-4 w-40 bg-slate-200 rounded"></div>
              @for (r of [1, 2, 3]; track r) {
                <div class="flex items-center justify-between gap-3 py-2 border-t border-slate-100">
                  <div class="space-y-1.5 flex-1">
                    <div class="h-3.5 w-44 bg-slate-200 rounded"></div>
                    <div class="h-3 w-32 bg-slate-100 rounded"></div>
                  </div>
                  <div class="h-7 w-20 bg-slate-200 rounded"></div>
                </div>
              }
            </div>
          </div>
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
            <div class="text-[11px] text-slate-400 mt-1">
              @if (overdueVisits().length > 0) {
                <span class="text-red-600 font-semibold">{{ overdueVisits().length }} atrasada(s)</span>
              } @else {
                Agendadas na sua agenda
              }
            </div>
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

        <!-- Funnel + Attention Alerts -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- Funil de Oportunidades -->
          <div class="lg:col-span-6 bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <lucide-icon [img]="TrendingUpIcon" class="w-4 h-4 text-[#CFA041]" />
                <div>
                  <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Funil de Oportunidades</h2>
                  <p class="text-[11px] text-slate-400">Distribuição dos seus leads por etapa</p>
                </div>
              </div>
              <a routerLink="/leads" class="text-xs font-semibold text-[#CFA041] hover:underline">Abrir Kanban →</a>
            </div>
            <div class="p-5 space-y-2.5">
              @for (stage of funnelStages(); track stage.key) {
                <a routerLink="/leads" class="block group">
                  <div
                    class="flex items-center justify-between px-3.5 py-2.5 rounded-sm text-xs font-semibold transition-all"
                    [class]="stage.barClass"
                    [style.width.%]="stage.widthPct"
                  >
                    <span class="truncate">{{ stage.label }}</span>
                    <span class="ml-2 px-2 py-0.5 rounded-sm bg-black/15 text-[11px] font-bold shrink-0">
                      {{ stage.count }}
                    </span>
                  </div>
                </a>
              }
            </div>
          </div>

          <!-- Leads que Precisam de Atenção + Visitas Atrasadas -->
          <div class="lg:col-span-6 bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden flex flex-col">
            <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <lucide-icon [img]="FlameIcon" class="w-4 h-4 text-amber-500" />
                <div>
                  <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Precisam de Atenção</h2>
                  <p class="text-[11px] text-slate-400">Leads sem avanço há +3 dias e visitas atrasadas</p>
                </div>
              </div>
              <a routerLink="/leads" class="text-xs font-semibold text-[#CFA041] hover:underline">Ver clientes →</a>
            </div>

            @if (attentionLeads().length === 0 && overdueVisits().length === 0) {
              <div class="p-8 text-center text-sm text-slate-500 my-auto">
                Tudo em dia! Nenhum lead parado ou visita atrasada no momento.
              </div>
            } @else {
              <div class="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                @for (v of overdueVisits(); track v.id) {
                  <div class="px-5 py-3 flex items-center justify-between gap-3 bg-red-50/40">
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5 text-xs font-semibold text-red-700">
                        <lucide-icon [img]="AlertTriangleIcon" class="w-3.5 h-3.5 shrink-0" />
                        <span class="truncate">Visita atrasada · {{ v.visitorName }}</span>
                      </div>
                      <div class="text-[11px] text-slate-500 truncate mt-0.5">
                        {{ v.scheduledAt | date:"dd/MM 'às' HH:mm" }} · {{ v.propertyCode }}
                      </div>
                    </div>
                    <a
                      routerLink="/visits"
                      class="px-2.5 py-1 rounded-sm border border-red-200 bg-white text-red-700 hover:bg-red-50 text-[11px] font-semibold shrink-0"
                    >
                      Resolver
                    </a>
                  </div>
                }

                @for (lead of attentionLeads(); track lead.id) {
                  <div class="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70">
                    <div class="min-w-0">
                      <div class="text-sm font-semibold text-[#1B2430] truncate">{{ lead.name }}</div>
                      <div class="text-[11px] text-slate-500 truncate">
                        {{ stageLabels[lead.stage] }} · parado há {{ daysSince(lead.updatedAt || lead.createdAt) }} dia(s)
                      </div>
                    </div>
                    @if (lead.phone) {
                      <a
                        [href]="whatsappUrl(lead.phone, lead.name)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shrink-0"
                      >
                        <lucide-icon [img]="MessageCircleIcon" class="w-3 h-3" />
                        WhatsApp
                      </a>
                    } @else {
                      <a
                        routerLink="/leads"
                        class="px-2.5 py-1 rounded-sm border border-slate-200 text-slate-700 hover:border-[#CFA041] text-[11px] font-semibold shrink-0"
                      >
                        Ver
                      </a>
                    }
                  </div>
                }
              </div>
            }
          </div>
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
  private readonly leadService = inject(LeadService);
  private readonly visitService = inject(VisitService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  readonly Eye = Eye;
  readonly TrendingUpIcon = TrendingUp;
  readonly FlameIcon = Flame;
  readonly AlertTriangleIcon = AlertTriangle;
  readonly MessageCircleIcon = MessageCircle;
  readonly stageLabels = LEAD_STAGE_LABELS;

  readonly data = signal<DashboardData | null>(null);
  readonly leads = signal<Lead[]>([]);
  readonly visits = signal<Visit[]>([]);
  readonly loading = signal(true);

  readonly funnelStages = computed(() => {
    const all = this.leads();
    const order: { key: LeadStage; widthPct: number; barClass: string }[] = [
      { key: 'NEW', widthPct: 100, barClass: 'bg-sky-600 text-white hover:bg-sky-700' },
      { key: 'CONTACTED', widthPct: 88, barClass: 'bg-amber-600 text-white hover:bg-amber-700' },
      { key: 'VISIT', widthPct: 76, barClass: 'bg-indigo-600 text-white hover:bg-indigo-700' },
      { key: 'PROPOSAL', widthPct: 64, barClass: 'bg-[#CFA041] text-white hover:bg-[#b88c35]' },
      { key: 'CLOSED_WON', widthPct: 52, barClass: 'bg-emerald-600 text-white hover:bg-emerald-700' },
    ];
    return order.map((s) => ({
      ...s,
      label: LEAD_STAGE_LABELS[s.key],
      count: all.filter((l) => l.stage === s.key).length,
    }));
  });

  readonly attentionLeads = computed(() => {
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    return this.leads()
      .filter((l) => l.stage === 'NEW' || l.stage === 'CONTACTED')
      .filter((l) => now - new Date(l.updatedAt || l.createdAt).getTime() >= threeDaysMs)
      .slice(0, 5);
  });

  readonly overdueVisits = computed(() => {
    const now = Date.now();
    return this.visits()
      .filter((v) => v.status === 'SCHEDULED' && new Date(v.scheduledAt).getTime() < now)
      .slice(0, 5);
  });

  firstName(): string {
    const name = this.auth.broker()?.name || 'Corretor';
    return name.split(' ')[0];
  }

  missingProfileFields(): string[] {
    const b = this.auth.broker();
    if (!b) return [];
    const missing: string[] = [];
    if (!b.phone) missing.push('WhatsApp');
    if (!b.creci) missing.push('CRECI');
    if (!b.city || !b.state) missing.push('Cidade/UF');
    if (!b.businessHours) missing.push('Horário de atendimento');
    if (!b.agencyId && !b.bio) missing.push('Biografia (Sobre)');
    return missing;
  }

  daysSince(iso: string): number {
    const diff = Date.now() - new Date(iso).getTime();
    return Math.max(1, Math.floor(diff / (24 * 60 * 60 * 1000)));
  }

  whatsappUrl(phone: string, name: string): string {
    const digits = phone.replace(/\D/g, '');
    const number = digits.startsWith('55') ? digits : `55${digits}`;
    return `https://wa.me/${number}?text=${encodeURIComponent(`Olá ${name}, tudo bem? Passando para dar continuidade ao seu atendimento.`)}`;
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
    this.leadService.list().subscribe({ next: (list) => this.leads.set(list) });
    this.visitService.list().subscribe({ next: (list) => this.visits.set(list) });
  }
}
