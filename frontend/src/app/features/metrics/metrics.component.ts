import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';
import {
  AlertCircle,
  BarChart3,
  BellRing,
  Building2,
  CalendarCheck,
  Download,
  ExternalLink,
  Eye,
  FileBarChart2,
  LucideAngularModule,
  MapPin,
  Pencil,
  Printer,
  TrendingUp,
  Users,
} from 'lucide-angular';
import { LEAD_STAGE_LABELS, Lead, LeadSource, LeadStage } from '../../core/models/lead.models';
import {
  PROPERTY_PURPOSE_LABELS,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  PropertyStatus,
} from '../../core/models/property.models';
import { LeadService } from '../../core/services/lead.service';
import {
  BrokerMetricsResponse,
  MetricsService,
  PropertyMetricItem,
} from '../../core/services/metrics.service';

@Component({
  selector: 'app-metrics',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, LucideAngularModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6 animate-fade-up">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Métricas &amp; Desempenho</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">Acompanhe visualizações do portal, funil de vendas e o mapa da sua carteira</span>
          </div>
        </div>
      </div>

      <!-- Sub-tabs -->
      <div class="flex flex-wrap gap-2 border-b border-slate-200">
        <button
          type="button"
          (click)="switchTab('overview')"
          class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'overview'
            ? 'border-[#CFA041] text-[#1B2430] bg-white'
            : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          <lucide-icon [img]="BarChart3Icon" [size]="15"></lucide-icon>
          <span>Visão Geral</span>
        </button>

        <button
          type="button"
          (click)="switchTab('ranking')"
          class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'ranking'
            ? 'border-[#CFA041] text-[#1B2430] bg-white'
            : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          <lucide-icon [img]="TrendingUpIcon" [size]="15"></lucide-icon>
          <span>Mais Visitados</span>
        </button>

        <button
          type="button"
          (click)="switchTab('map')"
          class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'map'
            ? 'border-[#CFA041] text-[#1B2430] bg-white'
            : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          <lucide-icon [img]="MapPinIcon" [size]="15"></lucide-icon>
          <span>Mapa da Carteira</span>
        </button>

        <button
          type="button"
          (click)="switchTab('reports')"
          class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'reports'
            ? 'border-[#CFA041] text-[#1B2430] bg-white'
            : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          <lucide-icon [img]="FileBarChart2Icon" [size]="15"></lucide-icon>
          <span>Relatórios</span>
        </button>
      </div>

      @if (loading()) {
        <!-- Skeleton -->
        <div class="space-y-6 animate-pulse">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            @for (i of [1, 2, 3, 4]; track i) {
              <div class="bg-white border border-slate-200 rounded-sm p-5 space-y-3">
                <div class="h-3.5 w-28 bg-slate-200 rounded-sm"></div>
                <div class="h-8 w-20 bg-slate-200 rounded-sm"></div>
                <div class="h-3 w-36 bg-slate-100 rounded-sm"></div>
              </div>
            }
          </div>
          <div class="bg-white border border-slate-200 rounded-sm p-6 space-y-4">
            <div class="h-4 w-44 bg-slate-200 rounded-sm"></div>
            @for (r of [1, 2, 3, 4]; track r) {
              <div class="space-y-1.5">
                <div class="flex justify-between">
                  <div class="h-3 w-28 bg-slate-200 rounded"></div>
                  <div class="h-3 w-12 bg-slate-100 rounded"></div>
                </div>
                <div class="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full w-2/3 bg-slate-200 rounded-full"></div>
                </div>
              </div>
            }
          </div>
        </div>
      } @else if (metrics(); as m) {
        @if (activeTab() === 'overview') {
          <!-- Reminders / Alerts -->
          @if (m.reminders && m.reminders.length > 0) {
            <div class="space-y-2.5">
              @for (rem of m.reminders; track rem.type) {
                <div
                  class="rounded-sm border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  [class]="rem.type === 'STALE_LEADS'
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-sky-50 border-sky-200 text-sky-950'"
                >
                  <div class="flex items-start gap-3">
                    <lucide-icon
                      [img]="rem.type === 'STALE_LEADS' ? AlertCircleIcon : BellRingIcon"
                      [size]="18"
                      class="shrink-0 mt-0.5"
                      [class]="rem.type === 'STALE_LEADS' ? 'text-amber-600' : 'text-sky-600'"
                    ></lucide-icon>
                    <div>
                      <p class="text-sm font-semibold">{{ rem.title }}</p>
                      <p class="text-xs opacity-80 mt-0.5">{{ rem.detail }}</p>
                    </div>
                  </div>
                  <a
                    [routerLink]="rem.route"
                    class="shrink-0 px-3.5 py-2 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider transition-colors text-center"
                  >
                    Ver agora →
                  </a>
                </div>
              }
            </div>
          }

          <!-- TAB 1: VISÃO GERAL -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white border border-slate-200 border-t-4 border-t-[#1B2430] rounded-sm p-5 shadow-xs space-y-2">
              <div class="flex items-center justify-between text-slate-500">
                <span class="text-xs font-semibold uppercase tracking-wider">Imóveis Ativos</span>
                <lucide-icon [img]="Building2Icon" [size]="17" class="text-[#CFA041]"></lucide-icon>
              </div>
              <div class="text-3xl font-bold text-[#1B2430]">{{ m.availableProperties }}</div>
              <p class="text-xs text-slate-500">
                {{ m.totalProperties }} cadastrados • {{ m.reservedProperties }} reserv. • {{ m.closedProperties }} fechados
              </p>
            </div>

            <div class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-5 shadow-xs space-y-2">
              <div class="flex items-center justify-between text-slate-500">
                <span class="text-xs font-semibold uppercase tracking-wider">Visualizações</span>
                <lucide-icon [img]="EyeIcon" [size]="17" class="text-[#CFA041]"></lucide-icon>
              </div>
              <div class="text-3xl font-bold text-[#1B2430]">{{ m.totalViews }}</div>
              <p class="text-xs text-slate-500">Acessos totais nas fichas dos seus imóveis</p>
            </div>

            <div class="bg-white border border-slate-200 border-t-4 border-t-emerald-600 rounded-sm p-5 shadow-xs space-y-2">
              <div class="flex items-center justify-between text-slate-500">
                <span class="text-xs font-semibold uppercase tracking-wider">Leads no CRM</span>
                <lucide-icon [img]="UsersIcon" [size]="17" class="text-emerald-600"></lucide-icon>
              </div>
              <div class="text-3xl font-bold text-[#1B2430]">{{ m.totalLeads }}</div>
              <p class="text-xs text-slate-500">{{ m.wonLeads }} negócio(s) fechado(s)</p>
            </div>

            <div class="bg-white border border-slate-200 border-t-4 border-t-sky-600 rounded-sm p-5 shadow-xs space-y-2">
              <div class="flex items-center justify-between text-slate-500">
                <span class="text-xs font-semibold uppercase tracking-wider">Visitas</span>
                <lucide-icon [img]="CalendarCheckIcon" [size]="17" class="text-sky-600"></lucide-icon>
              </div>
              <div class="text-3xl font-bold text-[#1B2430]">{{ m.totalVisits }}</div>
              <p class="text-xs text-slate-500">{{ m.completedVisits }} visita(s) realizada(s)</p>
            </div>
          </div>

          <!-- Funnel -->
          <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Funil de Leads (CRM)</h2>
                <p class="text-xs text-slate-500 mt-0.5">Distribuição atual dos seus contatos em cada etapa</p>
              </div>
              <a routerLink="/leads" class="text-xs font-semibold text-[#CFA041] hover:underline">Abrir Kanban →</a>
            </div>

            <div class="space-y-3">
              @for (stage of m.funnel; track stage.stage) {
                <div class="space-y-1">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-[#1B2430]">{{ stage.label }}</span>
                    <span class="text-slate-500 font-medium">{{ stage.count }} lead(s)</span>
                  </div>
                  <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all duration-500"
                      [style.width.%]="funnelPercent(stage.count)"
                      [class]="stage.stage === 'CLOSED_WON'
                        ? 'bg-emerald-500'
                        : stage.stage === 'CLOSED_LOST'
                          ? 'bg-rose-400'
                          : 'bg-[#CFA041]'"
                    ></div>
                  </div>
                </div>
              }
            </div>
          </div>
        } @else if (activeTab() === 'ranking') {
          <!-- TAB 2: MAIS VISITADOS -->
          <div class="bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden">
            <div class="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Ranking de Imóveis Mais Visitados</h2>
                <p class="text-xs text-slate-500 mt-0.5">Veja quais imóveis atraem mais cliques no portal e quantos leads geraram</p>
              </div>
              <span class="text-xs text-slate-500 font-medium">{{ m.properties.length }} imóvel(is)</span>
            </div>

            @if (m.properties.length === 0) {
              <div class="p-10 text-center text-sm text-slate-500">
                Você ainda não possui imóveis cadastrados.
              </div>
            } @else {
              <div class="divide-y divide-slate-100">
                @for (prop of m.properties; track prop.id; let idx = $index) {
                  <div class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-slate-50/70 transition-colors">
                    <div class="flex items-center gap-3.5 min-w-0 flex-1">
                      <span
                        class="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
                        [class]="idx < 3 ? 'bg-[#1B2430] text-[#CFA041]' : 'bg-slate-100 text-slate-500'"
                      >
                        {{ idx + 1 }}
                      </span>

                      <div class="w-16 h-12 rounded-sm bg-slate-200 overflow-hidden shrink-0">
                        @if (prop.coverPhotoUrl) {
                          <img [src]="prop.coverPhotoUrl" [alt]="prop.title" class="w-full h-full object-cover" />
                        }
                      </div>

                      <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="text-[11px] font-semibold text-slate-400">Ref. {{ prop.code }}</span>
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase" [class]="statusBadgeClass(prop.status)">
                            {{ statusLabels[prop.status] }}
                          </span>
                        </div>
                        <p class="text-sm font-semibold text-[#1B2430] truncate mt-0.5">{{ prop.title }}</p>
                        <p class="text-xs text-slate-500 truncate">
                          {{ prop.neighborhood ? prop.neighborhood + ' · ' : '' }}{{ prop.city }}/{{ prop.state }}
                          @if (prop.salePrice) { · {{ prop.salePrice | currency:'BRL':'symbol':'1.0-0' }} }
                          @else if (prop.rentPrice) { · {{ prop.rentPrice | currency:'BRL':'symbol':'1.0-0' }}/mês }
                        </p>
                      </div>
                    </div>

                    <div class="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <div class="flex items-center gap-4">
                        <div class="text-center">
                          <div class="flex items-center justify-center gap-1 text-sm font-bold text-[#1B2430]">
                            <lucide-icon [img]="EyeIcon" [size]="14" class="text-[#CFA041]"></lucide-icon>
                            <span>{{ prop.viewsCount }}</span>
                          </div>
                          <span class="text-[10px] uppercase text-slate-400 font-semibold">Visitas</span>
                        </div>
                        <div class="text-center">
                          <div class="flex items-center justify-center gap-1 text-sm font-bold text-emerald-700">
                            <lucide-icon [img]="UsersIcon" [size]="14" class="text-emerald-600"></lucide-icon>
                            <span>{{ prop.leadsCount }}</span>
                          </div>
                          <span class="text-[10px] uppercase text-slate-400 font-semibold">Leads</span>
                        </div>
                      </div>

                      <div class="flex items-center gap-1.5">
                        <a
                          [routerLink]="['/properties', prop.id, 'edit']"
                          title="Editar imóvel"
                          class="p-2 rounded-sm border border-slate-200 hover:border-[#1B2430] text-slate-600 hover:text-[#1B2430] transition-colors"
                        >
                          <lucide-icon [img]="PencilIcon" [size]="14"></lucide-icon>
                        </a>
                        <a
                          [routerLink]="['/p', prop.id]"
                          target="_blank"
                          title="Abrir no portal público"
                          class="p-2 rounded-sm border border-slate-200 hover:border-[#CFA041] text-slate-600 hover:text-[#CFA041] transition-colors"
                        >
                          <lucide-icon [img]="ExternalLinkIcon" [size]="14"></lucide-icon>
                        </a>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        } @else if (activeTab() === 'map') {
          <!-- TAB 3: MAPA DA CARTEIRA -->
          <div class="bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden">
            <div class="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Mapa da Sua Carteira</h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  Clique em qualquer pino para ver detalhes, visualizações e editar o imóvel.
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  (click)="setMapStatus('ALL')"
                  class="px-3 py-1.5 rounded-full font-semibold border cursor-pointer transition-colors"
                  [class]="mapStatusFilter() === 'ALL' ? 'bg-[#1B2430] text-white border-[#1B2430]' : 'bg-white text-slate-600 border-slate-200'"
                >
                  Todos ({{ mapProperties().length }})
                </button>
                <button
                  type="button"
                  (click)="setMapStatus('AVAILABLE')"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold border cursor-pointer transition-colors"
                  [class]="mapStatusFilter() === 'AVAILABLE' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'"
                >
                  <span class="w-2 h-2 rounded-full bg-emerald-500" [class.bg-white]="mapStatusFilter() === 'AVAILABLE'"></span>
                  Disponíveis
                </button>
                <button
                  type="button"
                  (click)="setMapStatus('RESERVED')"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold border cursor-pointer transition-colors"
                  [class]="mapStatusFilter() === 'RESERVED' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-200'"
                >
                  <span class="w-2 h-2 rounded-full bg-amber-500" [class.bg-white]="mapStatusFilter() === 'RESERVED'"></span>
                  Reservados
                </button>
                <button
                  type="button"
                  (click)="setMapStatus('CLOSED')"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold border cursor-pointer transition-colors"
                  [class]="mapStatusFilter() === 'CLOSED' ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-600 border-slate-200'"
                >
                  <span class="w-2 h-2 rounded-full bg-sky-500" [class.bg-white]="mapStatusFilter() === 'CLOSED'"></span>
                  Vendidos / Alugados
                </button>
              </div>
            </div>

            <div class="relative h-[500px] w-full bg-slate-100">
              <div id="broker-portfolio-map" class="w-full h-full z-10"></div>

              @if (mapProperties().length === 0) {
                <div class="absolute inset-0 z-20 flex items-center justify-center bg-white/85 p-6 text-center">
                  <div class="max-w-sm space-y-2">
                    <p class="text-sm font-semibold text-[#1B2430]">Nenhum imóvel com localização no mapa</p>
                    <p class="text-xs text-slate-500">
                      Adicione a latitude e longitude ao editar seus imóveis para visualizá-los distribuídos no mapa.
                    </p>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        @if (activeTab() === 'reports') {
          <!-- TAB 4: RELATÓRIOS GERENCIAIS -->
          <div class="space-y-6">
            <!-- Period Filter & Export Actions -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-sm p-4">
              <div class="flex flex-wrap items-center gap-2">
                @for (p of reportPeriods; track p.days) {
                  <button
                    type="button"
                    (click)="reportDays.set(p.days)"
                    class="px-3.5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                    [class]="reportDays() === p.days ? 'bg-[#1B2430] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                  >
                    {{ p.label }}
                  </button>
                }
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="exportLeadsCsv()"
                  class="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  <lucide-icon [img]="DownloadIcon" [size]="14" />
                  Exportar CSV
                </button>
                <button
                  type="button"
                  (click)="printReport()"
                  class="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-slate-300 bg-white hover:border-[#1B2430] text-slate-700 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  <lucide-icon [img]="PrinterIcon" [size]="14" />
                  Imprimir / PDF
                </button>
              </div>
            </div>

            <!-- Report KPIs -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div class="bg-white border border-slate-200 rounded-sm p-5">
                <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Total de Leads</div>
                <div class="text-3xl font-bold text-[#1B2430] mt-1">{{ reportLeads().length }}</div>
              </div>
              <div class="bg-white border border-slate-200 rounded-sm p-5">
                <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Convertidos</div>
                <div class="text-3xl font-bold text-emerald-600 mt-1">{{ reportWonCount() }}</div>
              </div>
              <div class="bg-white border border-slate-200 rounded-sm p-5">
                <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Taxa de Conversão</div>
                <div class="text-3xl font-bold text-[#CFA041] mt-1">{{ reportConversionRate() }}%</div>
              </div>
              <div class="bg-white border border-slate-200 rounded-sm p-5">
                <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Perdidos</div>
                <div class="text-3xl font-bold text-red-600 mt-1">{{ reportLostCount() }}</div>
              </div>
            </div>

            <!-- Charts Grid: By Source + By Stage -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div class="bg-white border border-slate-200 rounded-sm p-6 space-y-4">
                <div>
                  <h3 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Leads por Origem</h3>
                  <p class="text-xs text-slate-400">De onde estão vindo seus contatos no período</p>
                </div>
                <div class="space-y-3">
                  @for (row of reportBySource(); track row.key) {
                    <div class="space-y-1">
                      <div class="flex items-center justify-between text-xs">
                        <span class="font-medium text-slate-700">{{ row.label }}</span>
                        <span class="font-semibold text-[#1B2430]">{{ row.count }} ({{ row.pct }}%)</span>
                      </div>
                      <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full rounded-full bg-[#1B2430]" [style.width.%]="row.pct"></div>
                      </div>
                    </div>
                  }
                </div>
              </div>

              <div class="bg-white border border-slate-200 rounded-sm p-6 space-y-4">
                <div>
                  <h3 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Distribuição por Etapa</h3>
                  <p class="text-xs text-slate-400">Situação atual dos leads captados no período</p>
                </div>
                <div class="space-y-3">
                  @for (row of reportByStage(); track row.key) {
                    <div class="space-y-1">
                      <div class="flex items-center justify-between text-xs">
                        <span class="font-medium text-slate-700">{{ row.label }}</span>
                        <span class="font-semibold text-[#1B2430]">{{ row.count }} ({{ row.pct }}%)</span>
                      </div>
                      <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full rounded-full" [class]="row.color" [style.width.%]="row.pct"></div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- Detailed Table -->
            <div class="bg-white border border-slate-200 rounded-sm overflow-hidden">
              <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">
                  Detalhamento de Leads ({{ reportLeads().length }})
                </h3>
              </div>
              @if (reportLeads().length === 0) {
                <div class="p-8 text-center text-sm text-slate-500">
                  Nenhum lead registrado neste período.
                </div>
              } @else {
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs">
                    <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                      <tr>
                        <th class="px-4 py-3 font-semibold">Cliente</th>
                        <th class="px-4 py-3 font-semibold">Contato</th>
                        <th class="px-4 py-3 font-semibold">Origem</th>
                        <th class="px-4 py-3 font-semibold">Etapa</th>
                        <th class="px-4 py-3 font-semibold">Entrada</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                      @for (l of reportLeads(); track l.id) {
                        <tr class="hover:bg-slate-50/70">
                          <td class="px-4 py-3 font-semibold text-[#1B2430]">{{ l.name }}</td>
                          <td class="px-4 py-3 text-slate-600">{{ l.phone || l.email || '—' }}</td>
                          <td class="px-4 py-3 text-slate-600">{{ sourceLabel(l.source) }}</td>
                          <td class="px-4 py-3">
                            <span class="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700 font-semibold">
                              {{ leadStageLabels[l.stage] }}
                            </span>
                          </td>
                          <td class="px-4 py-3 text-slate-500">{{ l.createdAt | date:'dd/MM/yyyy' }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class MetricsComponent implements OnInit, OnDestroy {
  private readonly metricsService = inject(MetricsService);
  private readonly leadService = inject(LeadService);

  readonly BarChart3Icon = BarChart3;
  readonly FileBarChart2Icon = FileBarChart2;
  readonly DownloadIcon = Download;
  readonly PrinterIcon = Printer;
  readonly leadStageLabels = LEAD_STAGE_LABELS;
  readonly BellRingIcon = BellRing;
  readonly AlertCircleIcon = AlertCircle;
  readonly TrendingUpIcon = TrendingUp;
  readonly MapPinIcon = MapPin;
  readonly Building2Icon = Building2;
  readonly EyeIcon = Eye;
  readonly UsersIcon = Users;
  readonly CalendarCheckIcon = CalendarCheck;
  readonly PencilIcon = Pencil;
  readonly ExternalLinkIcon = ExternalLink;

  readonly statusLabels = PROPERTY_STATUS_LABELS;
  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;

  readonly activeTab = signal<'overview' | 'ranking' | 'map' | 'reports'>('overview');
  readonly loading = signal(true);
  readonly metrics = signal<BrokerMetricsResponse | null>(null);
  readonly allLeads = signal<Lead[]>([]);
  readonly reportDays = signal<number>(30);
  readonly reportPeriods = [
    { days: 7, label: 'Últimos 7 dias' },
    { days: 30, label: 'Últimos 30 dias' },
    { days: 90, label: 'Últimos 90 dias' },
    { days: 0, label: 'Todo o período' },
  ];
  readonly mapStatusFilter = signal<'ALL' | 'AVAILABLE' | 'RESERVED' | 'CLOSED'>('ALL');

  readonly reportLeads = computed(() => {
    const days = this.reportDays();
    const list = this.allLeads();
    if (days === 0) return list;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return list.filter((l) => new Date(l.createdAt).getTime() >= cutoff);
  });

  readonly reportWonCount = computed(() => this.reportLeads().filter((l) => l.stage === 'CLOSED_WON').length);
  readonly reportLostCount = computed(() => this.reportLeads().filter((l) => l.stage === 'CLOSED_LOST').length);
  readonly reportConversionRate = computed(() => {
    const total = this.reportLeads().length;
    if (total === 0) return '0.0';
    return ((this.reportWonCount() / total) * 100).toFixed(1);
  });

  readonly reportBySource = computed(() => {
    const list = this.reportLeads();
    const total = list.length || 1;
    const sources: { key: LeadSource; label: string }[] = [
      { key: 'PUBLIC_PORTAL', label: 'Portal Público' },
      { key: 'WHATSAPP', label: 'Widget WhatsApp' },
      { key: 'MANUAL', label: 'Cadastro Manual' },
      { key: 'REFERRAL', label: 'Indicação' },
      { key: 'OTHER', label: 'Outro' },
    ];
    return sources.map((s) => {
      const count = list.filter((l) => l.source === s.key).length;
      return { ...s, count, pct: Math.round((count / total) * 100) };
    });
  });

  readonly reportByStage = computed(() => {
    const list = this.reportLeads();
    const total = list.length || 1;
    const stages: { key: LeadStage; color: string }[] = [
      { key: 'NEW', color: 'bg-sky-500' },
      { key: 'CONTACTED', color: 'bg-amber-500' },
      { key: 'VISIT', color: 'bg-indigo-500' },
      { key: 'PROPOSAL', color: 'bg-[#CFA041]' },
      { key: 'CLOSED_WON', color: 'bg-emerald-600' },
      { key: 'CLOSED_LOST', color: 'bg-red-500' },
    ];
    return stages.map((s) => {
      const count = list.filter((l) => l.stage === s.key).length;
      return { key: s.key, label: LEAD_STAGE_LABELS[s.key], color: s.color, count, pct: Math.round((count / total) * 100) };
    });
  });

  readonly mapProperties = computed(() => {
    const list = this.metrics()?.properties ?? [];
    return list.filter((p) => p.latitude !== null && p.longitude !== null);
  });

  private map?: L.Map;
  private markerLayer?: L.LayerGroup;

  ngOnInit(): void {
    this.metricsService.getMetrics().subscribe({
      next: (res) => {
        this.metrics.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
    this.leadService.list().subscribe({ next: (list) => this.allLeads.set(list) });
  }

  ngOnDestroy(): void {
    this.destroyMap();
  }

  switchTab(tab: 'overview' | 'ranking' | 'map' | 'reports'): void {
    this.activeTab.set(tab);
    if (tab === 'map') {
      setTimeout(() => this.initMap(), 50);
    } else {
      this.destroyMap();
    }
  }

  sourceLabel(source: LeadSource): string {
    switch (source) {
      case 'PUBLIC_PORTAL': return 'Portal Público';
      case 'WHATSAPP': return 'Widget WhatsApp';
      case 'MANUAL': return 'Manual';
      case 'REFERRAL': return 'Indicação';
      default: return 'Outro';
    }
  }

  exportLeadsCsv(): void {
    const rows = this.reportLeads();
    const header = ['Nome', 'Telefone', 'E-mail', 'Origem', 'Etapa', 'Imóvel', 'Orçamento', 'Data de Entrada'];
    const lines = [
      header.join(';'),
      ...rows.map((l) =>
        [
          l.name,
          l.phone || '',
          l.email || '',
          this.sourceLabel(l.source),
          LEAD_STAGE_LABELS[l.stage],
          l.propertyCode || '',
          l.maxBudget ?? '',
          new Date(l.createdAt).toLocaleDateString('pt-BR'),
        ]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(';'),
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  printReport(): void {
    window.print();
  }

  setMapStatus(status: 'ALL' | 'AVAILABLE' | 'RESERVED' | 'CLOSED'): void {
    this.mapStatusFilter.set(status);
    this.renderMarkers();
  }

  funnelPercent(count: number): number {
    const total = this.metrics()?.totalLeads ?? 0;
    if (total === 0) return 0;
    return Math.max(Math.round((count / total) * 100), count > 0 ? 6 : 0);
  }

  statusBadgeClass(status: PropertyStatus): string {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'RESERVED':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'SOLD':
      case 'RENTED':
        return 'bg-sky-50 text-sky-700 border border-sky-200';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  }

  private initMap(): void {
    const el = document.getElementById('broker-portfolio-map');
    if (!el) return;
    this.destroyMap();

    this.map = L.map(el, { zoomControl: true }).setView([-21.2089, -50.4328], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(this.map);

    this.markerLayer = L.layerGroup().addTo(this.map);
    this.renderMarkers();
  }

  private renderMarkers(): void {
    if (!this.map || !this.markerLayer) return;
    this.markerLayer.clearLayers();

    const filter = this.mapStatusFilter();
    const items = this.mapProperties().filter((p) => {
      if (filter === 'ALL') return true;
      if (filter === 'CLOSED') return p.status === 'SOLD' || p.status === 'RENTED';
      return p.status === filter;
    });

    const bounds: [number, number][] = [];

    for (const prop of items) {
      const lat = Number(prop.latitude);
      const lng = Number(prop.longitude);
      bounds.push([lat, lng]);

      const color = this.pinColor(prop.status);
      const priceText = prop.salePrice
        ? `R$ ${prop.salePrice.toLocaleString('pt-BR')}`
        : prop.rentPrice
          ? `R$ ${prop.rentPrice.toLocaleString('pt-BR')}/mês`
          : '';

      const popupHtml = `
        <div style="width:220px;font-family:inherit;">
          ${prop.coverPhotoUrl ? `<img src="${prop.coverPhotoUrl}" style="width:100%;height:105px;object-fit:cover;border-radius:4px;margin-bottom:8px;" />` : ''}
          <div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:600;">Ref. ${prop.code} • ${this.statusLabels[prop.status]}</div>
          <div style="font-size:13px;font-weight:700;color:#1B2430;margin:2px 0;">${prop.title}</div>
          ${priceText ? `<div style="font-size:14px;font-weight:700;color:#CFA041;margin-bottom:6px;">${priceText}</div>` : ''}
          <div style="display:flex;align-items:center;gap:10px;font-size:11px;color:#475569;margin-bottom:8px;">
            <span style="display:inline-flex;align-items:center;gap:4px;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#CFA041" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
              ${prop.viewsCount} visitas
            </span>
            <span style="display:inline-flex;align-items:center;gap:4px;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              ${prop.leadsCount} leads
            </span>
          </div>
          <div style="display:flex;gap:6px;">
            <a href="/properties/${prop.id}/edit" style="flex:1;text-align:center;padding:5px 8px;background:#1B2430;color:#fff;font-size:11px;font-weight:600;border-radius:3px;text-decoration:none;">Editar</a>
            <a href="/p/${prop.id}" target="_blank" style="flex:1;text-align:center;padding:5px 8px;border:1px solid #cbd5e1;color:#1B2430;font-size:11px;font-weight:600;border-radius:3px;text-decoration:none;">Portal</a>
          </div>
        </div>
      `;

      L.circleMarker([lat, lng], {
        radius: 10,
        fillColor: color,
        color: '#ffffff',
        weight: 2.5,
        fillOpacity: 0.95,
      })
        .bindPopup(popupHtml)
        .addTo(this.markerLayer);
    }

    if (bounds.length > 0) {
      this.map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    }
  }

  private pinColor(status: PropertyStatus): string {
    switch (status) {
      case 'AVAILABLE':
        return '#10b981';
      case 'RESERVED':
        return '#f59e0b';
      case 'SOLD':
      case 'RENTED':
        return '#0284c7';
      default:
        return '#64748b';
    }
  }

  private destroyMap(): void {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
      this.markerLayer = undefined;
    }
  }
}
