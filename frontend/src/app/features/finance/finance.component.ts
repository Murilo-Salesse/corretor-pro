import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Check, Lock, LucideAngularModule } from 'lucide-angular';
import { Deal, DealStatus, DealType, FinanceSummary } from '../../core/models/finance.models';
import { Lead } from '../../core/models/lead.models';
import { PropertySummary } from '../../core/models/property.models';
import { AuthService } from '../../core/services/auth.service';
import { FinanceService } from '../../core/services/finance.service';
import { LeadService } from '../../core/services/lead.service';
import { PropertyService } from '../../core/services/property.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { AppDatePickerComponent } from '../../shared/components/app-date-picker/app-date-picker.component';
import { AppSelectComponent, SelectOption } from '../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-finance',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CurrencyPipe, DatePipe, LucideAngularModule, AppSelectComponent, AppDatePickerComponent],
  template: `
    <div class="space-y-6 animate-fade-up">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Financeiro &amp; Comissões</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">Acompanhe seu VGV, comissões a receber, recebidas e meta mensal</span>
          </div>
        </div>

        @if (!isEssential()) {
          <button
            type="button"
            (click)="showForm.set(!showForm())"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            {{ showForm() ? 'Fechar formulário' : '+ Registrar Fechamento' }}
          </button>
        }
      </div>

      @if (isEssential()) {
        <div class="bg-white border border-amber-200 rounded-sm p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-4 shadow-xs">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-amber-100 text-amber-800 text-xs font-semibold uppercase tracking-wider">
            <lucide-icon [img]="Lock" class="w-3.5 h-3.5" />
            Plano Profissional
          </div>
          <h2 class="text-xl font-semibold text-[#1B2430]">Controle Financeiro &amp; Comissões</h2>
          <p class="text-sm text-slate-600 leading-relaxed">
            Acompanhe seu VGV mensal e anual, calcule comissões automaticamente (inclusive parcerias 50/50), controle o que está a receber e defina sua meta mensal.
          </p>
          <button
            type="button"
            (click)="ui.openUpgradeModal('o módulo Financeiro & Comissões')"
            class="px-6 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Melhorar plano →
          </button>
        </div>
      } @else {
        <!-- Create Deal Form -->
        @if (showForm()) {
          <form [formGroup]="form" (ngSubmit)="saveDeal()" class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 shadow-xs space-y-4">
            <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Registrar Venda ou Locação</h2>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">
                  Imóvel {{ isTeamMember() ? '*' : '(opcional)' }}
                </label>
                <app-select
                  formControlName="propertyId"
                  [options]="propertyOptions()"
                  placeholder="Selecionar imóvel..."
                  (ngModelChange)="onSelectProperty()"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Título do Fechamento *</label>
                <input
                  formControlName="title"
                  [readonly]="isTeamMember()"
                  placeholder="Ex: Casa 3 Quartos - Centro"
                  class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041] read-only:bg-slate-100 read-only:text-slate-500"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Tipo *</label>
                <app-select formControlName="dealType" [options]="dealTypeOptions" placeholder="Selecione..." />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Cliente (Lead opcional)</label>
                <app-select
                  formControlName="leadId"
                  [options]="leadOptions()"
                  placeholder="Selecionar cliente..."
                  (ngModelChange)="onSelectLead()"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Nome do Cliente</label>
                <input formControlName="clientName" placeholder="Nome do comprador/inquilino" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Data do Fechamento *</label>
                <app-date-picker formControlName="closedAt" placeholder="Selecionar data..." />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Valor Fechado (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  formControlName="dealValue"
                  [readonly]="isTeamMember()"
                  placeholder="500000"
                  class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041] read-only:bg-slate-100 read-only:text-slate-500"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">
                  Comissão (%) *
                  @if (isTeamMember()) {
                    <span class="text-[10px] font-normal text-amber-700 normal-case">(definida pela imobiliária)</span>
                  }
                </label>
                <input
                  type="number"
                  step="0.1"
                  formControlName="commissionRate"
                  [readonly]="isTeamMember()"
                  placeholder="6"
                  class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041] read-only:bg-slate-100 read-only:text-slate-500"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Status</label>
                <app-select formControlName="status" [options]="statusOptions" placeholder="Selecione..." />
              </div>
            </div>

            <!-- Multi-broker partnership split -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-3 border-t border-slate-100">
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Corretores participantes</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  formControlName="participantsCount"
                  (input)="onParticipantsChange()"
                  class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                />
              </div>

              @if ((form.controls.participantsCount.value || 1) > 1) {
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-[#CFA041]">Sua participação na comissão (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="100"
                    formControlName="mySharePercent"
                    class="w-full h-10 px-3 rounded-sm border border-[#CFA041] text-sm focus:outline-none"
                  />
                </div>
              }

              <div class="sm:text-right" [class.sm:col-span-2]="(form.controls.participantsCount.value || 1) <= 1">
                <div class="text-xs text-slate-500">
                  @if ((form.controls.participantsCount.value || 1) > 1) {
                    <span>Parceria entre {{ form.controls.participantsCount.value }} corretores ({{ form.controls.mySharePercent.value }}% seu)</span>
                  } @else {
                    <span>Venda direta (100% sua comissão)</span>
                  }
                </div>
                <div class="text-sm text-slate-600 mt-0.5">
                  Sua comissão estimada:
                  <strong class="text-lg text-emerald-700 ml-1">
                    {{ previewCommission() | currency:'BRL':'symbol':'1.2-2' }}
                  </strong>
                </div>
              </div>
            </div>

            <div class="flex justify-end gap-2">
              <button type="button" (click)="showForm.set(false)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">
                Cancelar
              </button>
              <button type="submit" [disabled]="saving() || form.invalid" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer">
                {{ saving() ? 'Salvando...' : 'Salvar Fechamento' }}
              </button>
            </div>
          </form>
        }

        @if (loading()) {
          <div class="space-y-5 animate-pulse">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              @for (n of [1, 2, 3, 4]; track n) {
                <div class="bg-white border border-slate-200 rounded-sm p-5 space-y-3">
                  <div class="h-3 w-28 bg-slate-200 rounded"></div>
                  <div class="h-7 w-24 bg-slate-200 rounded"></div>
                  <div class="h-3 w-36 bg-slate-100 rounded"></div>
                </div>
              }
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div class="lg:col-span-5 bg-white border border-slate-200 rounded-sm p-6 space-y-4">
                <div class="h-4 w-44 bg-slate-200 rounded"></div>
                <div class="h-3 w-56 bg-slate-100 rounded"></div>
                <div class="h-3 w-full bg-slate-200 rounded-full"></div>
                <div class="h-6 w-32 bg-slate-200 rounded"></div>
              </div>
              <div class="lg:col-span-7 bg-white border border-slate-200 rounded-sm p-6 space-y-4">
                <div class="h-4 w-44 bg-slate-200 rounded"></div>
                <div class="flex items-end gap-3 h-32 pt-4">
                  <div class="flex-1 h-16 bg-slate-200 rounded-t"></div>
                  <div class="flex-1 h-24 bg-slate-200 rounded-t"></div>
                  <div class="flex-1 h-14 bg-slate-100 rounded-t"></div>
                  <div class="flex-1 h-28 bg-slate-200 rounded-t"></div>
                  <div class="flex-1 h-20 bg-slate-200 rounded-t"></div>
                  <div class="flex-1 h-24 bg-slate-100 rounded-t"></div>
                </div>
              </div>
            </div>
          </div>
        } @else if (summary(); as s) {
          <!-- KPI Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
              <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">VGV do Mês</div>
              <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ s.monthVgv | currency:'BRL':'symbol':'1.0-0' }}</div>
              <div class="text-[11px] text-slate-400 mt-1">No ano: {{ s.yearVgv | currency:'BRL':'symbol':'1.0-0' }}</div>
            </div>

            <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
              <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Comissões Recebidas (Mês)</div>
              <div class="text-2xl font-bold text-emerald-700 mt-1">{{ s.monthReceivedCommission | currency:'BRL':'symbol':'1.0-0' }}</div>
              <div class="text-[11px] text-slate-400 mt-1">No ano: {{ s.yearReceivedCommission | currency:'BRL':'symbol':'1.0-0' }}</div>
            </div>

            <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
              <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Comissões a Receber</div>
              <div class="text-2xl font-bold text-[#CFA041] mt-1">{{ s.totalPendingCommission | currency:'BRL':'symbol':'1.0-0' }}</div>
              <div class="text-[11px] text-slate-400 mt-1">Aguardando assinatura / repasse</div>
            </div>

            <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
              <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Taxa de Conversão</div>
              <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ s.conversionRate }}%</div>
              <div class="text-[11px] text-slate-400 mt-1">{{ s.closedDealsCount }} fechamento(s) · {{ s.totalLeadsCount }} lead(s)</div>
            </div>
          </div>

          <!-- Monthly Goal + 6-month Chart -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <!-- Monthly Goal -->
            <div class="lg:col-span-5 bg-white border border-slate-200 rounded-sm p-6 shadow-xs flex flex-col justify-between space-y-4">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Meta Mensal de Comissões</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Acompanhe quanto falta para bater sua meta do mês</p>
                </div>
                <button
                  type="button"
                  (click)="toggleEditGoal()"
                  class="text-xs font-semibold text-[#CFA041] hover:underline cursor-pointer"
                >
                  {{ editingGoal() ? 'Cancelar' : (s.monthlyGoal ? 'Editar meta' : 'Definir meta') }}
                </button>
              </div>

              @if (editingGoal()) {
                <div class="flex gap-2">
                  <input
                    type="number"
                    [(ngModel)]="goalInput"
                    placeholder="Ex: 20000"
                    class="flex-1 h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                  />
                  <button
                    type="button"
                    (click)="saveGoal()"
                    class="px-4 h-10 rounded-sm bg-[#1B2430] text-white text-xs font-semibold uppercase cursor-pointer"
                  >
                    Salvar
                  </button>
                </div>
              }

              @if (s.monthlyGoal && s.monthlyGoal > 0) {
                <div class="space-y-2">
                  <div class="flex items-baseline justify-between">
                    <span class="text-xl font-bold text-[#1B2430]">
                      {{ s.monthReceivedCommission | currency:'BRL':'symbol':'1.0-0' }}
                    </span>
                    <span class="text-xs text-slate-500">
                      de {{ s.monthlyGoal | currency:'BRL':'symbol':'1.0-0' }} ({{ goalPercent() }}%)
                    </span>
                  </div>
                  <div class="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all duration-500"
                      [style.width.%]="goalPercent()"
                      [class]="goalPercent() >= 100 ? 'bg-emerald-500' : 'bg-[#CFA041]'"
                    ></div>
                  </div>
                </div>
              } @else {
                <div class="p-4 rounded-sm bg-[#F6F7F9] border border-dashed border-slate-300 text-xs text-slate-500">
                  Nenhuma meta definida ainda. Clique em <strong>Definir meta</strong> para acompanhar seu progresso mensal.
                </div>
              }
            </div>

            <!-- 6-Month Commission Bar Chart -->
            <div class="lg:col-span-7 bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Comissões — Últimos 6 Meses</h2>
                <div class="flex items-center gap-3 text-[11px] text-slate-500">
                  <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-xs bg-emerald-600"></span> Recebidas</span>
                  <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-xs bg-[#CFA041]"></span> A Receber</span>
                </div>
              </div>

              <div class="grid grid-cols-6 gap-3 items-end h-40 pt-4">
                @for (pt of s.monthlySeries; track pt.monthLabel) {
                  <div class="flex flex-col items-center gap-1.5 h-full justify-end">
                    <div class="w-full flex items-end justify-center gap-1 h-28">
                      <div
                        class="w-3.5 sm:w-4 rounded-t-xs bg-emerald-600 transition-all"
                        [style.height.%]="barHeight(pt.received)"
                        [title]="'Recebidas: R$ ' + pt.received"
                      ></div>
                      <div
                        class="w-3.5 sm:w-4 rounded-t-xs bg-[#CFA041] transition-all"
                        [style.height.%]="barHeight(pt.pending)"
                        [title]="'A receber: R$ ' + pt.pending"
                      ></div>
                    </div>
                    <span class="text-[11px] font-medium text-slate-500">{{ pt.monthLabel }}</span>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Deals Table -->
          <div class="bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Histórico de Fechamentos</h2>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  (click)="statusFilter.set('ALL')"
                  class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase cursor-pointer"
                  [class]="statusFilter() === 'ALL' ? 'bg-[#1B2430] text-white' : 'bg-slate-100 text-slate-600'"
                >
                  Todos
                </button>
                <button
                  type="button"
                  (click)="statusFilter.set('PENDING')"
                  class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase cursor-pointer"
                  [class]="statusFilter() === 'PENDING' ? 'bg-[#CFA041] text-white' : 'bg-slate-100 text-slate-600'"
                >
                  A Receber
                </button>
                <button
                  type="button"
                  (click)="statusFilter.set('RECEIVED')"
                  class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase cursor-pointer"
                  [class]="statusFilter() === 'RECEIVED' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'"
                >
                  Recebidas
                </button>
              </div>
            </div>

            @if (filteredDeals().length === 0) {
              <div class="p-10 text-center text-sm text-slate-500">
                Nenhum fechamento registrado ainda. Clique em <strong>+ Registrar Fechamento</strong> para lançar sua primeira comissão.
              </div>
            } @else {
              <div class="divide-y divide-slate-100">
                @for (deal of filteredDeals(); track deal.id) {
                  <div class="p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                    <div class="space-y-1 min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-semibold text-sm text-[#1B2430]">{{ deal.title }}</span>
                        <span class="px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase bg-slate-100 text-slate-600">
                          {{ deal.dealType === 'SALE' ? 'Venda' : 'Locação' }}
                        </span>
                        @if ((deal.participantsCount || 1) > 1 || deal.partnerSplit) {
                          <span class="px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase bg-blue-50 text-blue-700">
                            Parceria ({{ deal.participantsCount || 2 }} corretores · {{ deal.mySharePercent ?? 50 }}%)
                          </span>
                        }
                        <span
                          class="px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase"
                          [class]="deal.status === 'RECEIVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
                        >
                          {{ deal.status === 'RECEIVED' ? 'Recebida' : 'A Receber' }}
                        </span>
                      </div>
                      <div class="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                        @if (deal.clientName) { <span>Cliente: {{ deal.clientName }}</span> }
                        <span>Fechado em {{ deal.closedAt | date:'dd/MM/yyyy' }}</span>
                        <span>Valor: {{ deal.dealValue | currency:'BRL':'symbol':'1.0-0' }} ({{ deal.commissionRate }}%)</span>
                      </div>
                    </div>

                    <div class="flex items-center gap-3 shrink-0">
                      <div class="text-right">
                        <div class="text-[11px] uppercase text-slate-400">Comissão</div>
                        <div class="text-base font-bold" [class]="deal.status === 'RECEIVED' ? 'text-emerald-700' : 'text-[#CFA041]'">
                          {{ deal.commissionValue | currency:'BRL':'symbol':'1.2-2' }}
                        </div>
                      </div>

                      <button
                        type="button"
                        (click)="toggleStatus(deal)"
                        class="inline-flex items-center gap-1 px-3 h-8 rounded-sm border text-xs font-semibold cursor-pointer transition-colors"
                        [class]="deal.status === 'RECEIVED'
                          ? 'border-slate-300 text-slate-600 hover:bg-slate-100'
                          : 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'"
                      >
                        @if (deal.status !== 'RECEIVED') {
                          <lucide-icon [img]="Check" class="w-3.5 h-3.5" />
                        }
                        {{ deal.status === 'RECEIVED' ? 'Marcar Pendente' : 'Recebida' }}
                      </button>

                      @if (!isTeamMember()) {
                        <button
                          type="button"
                          (click)="deleteDeal(deal)"
                          class="px-2.5 h-8 rounded-sm border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                        >
                          Excluir
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        }
      }
    </div>
  `,
})
export class FinanceComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly financeService = inject(FinanceService);
  private readonly propertyService = inject(PropertyService);
  private readonly leadService = inject(LeadService);
  readonly auth = inject(AuthService);
  readonly ui = inject(UiFeedbackService);
  readonly Lock = Lock;
  readonly Check = Check;

  readonly dealTypeOptions: SelectOption[] = [
    { value: 'SALE', label: 'Venda' },
    { value: 'RENT', label: 'Locação' },
  ];
  readonly statusOptions: SelectOption[] = [
    { value: 'PENDING', label: 'A Receber (Pendente)' },
    { value: 'RECEIVED', label: 'Recebida' },
  ];
  readonly propertyOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Selecionar imóvel...' },
    ...this.properties().map((p) => ({ value: p.id, label: `${p.code} — ${p.title}` })),
  ]);
  readonly leadOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Selecionar cliente...' },
    ...this.leads().map((l) => ({ value: l.id, label: l.name })),
  ]);

  readonly summary = signal<FinanceSummary | null>(null);
  readonly loading = signal(true);
  readonly properties = signal<PropertySummary[]>([]);
  readonly leads = signal<Lead[]>([]);
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly editingGoal = signal(false);
  readonly statusFilter = signal<'ALL' | DealStatus>('ALL');
  goalInput: number | null = null;

  readonly form = this.fb.group({
    propertyId: [''],
    leadId: [''],
    title: ['', Validators.required],
    dealType: ['SALE' as DealType, Validators.required],
    clientName: [''],
    dealValue: [null as number | null, [Validators.required, Validators.min(0.01)]],
    commissionRate: [6 as number | null, [Validators.required, Validators.min(0.01)]],
    partnerSplit: [false],
    participantsCount: [1 as number | null, [Validators.min(1)]],
    mySharePercent: [100 as number | null, [Validators.min(0.1), Validators.max(100)]],
    status: ['PENDING' as DealStatus],
    closedAt: [new Date().toISOString().slice(0, 10), Validators.required],
    notes: [''],
  });

  readonly filteredDeals = computed(() => {
    const deals = this.summary()?.deals ?? [];
    const f = this.statusFilter();
    return f === 'ALL' ? deals : deals.filter((d) => d.status === f);
  });

  readonly goalPercent = computed(() => {
    const s = this.summary();
    if (!s || !s.monthlyGoal || s.monthlyGoal <= 0) return 0;
    return Math.min(100, Math.round((s.monthReceivedCommission / s.monthlyGoal) * 100));
  });

  isEssential(): boolean {
    return this.auth.broker()?.plan === 'ESSENTIAL';
  }

  isTeamMember(): boolean {
    return !!this.auth.broker()?.agencyId;
  }

  ngOnInit(): void {
    if (this.isEssential()) return;
    if (this.isTeamMember()) {
      const rate = this.auth.broker()?.defaultCommissionRate ?? 3;
      this.form.controls.commissionRate.setValue(rate);
      this.form.controls.propertyId.addValidators(Validators.required);
      this.form.controls.propertyId.updateValueAndValidity();
    }
    this.loadSummary();
    this.propertyService.list({ size: 100 }).subscribe((res) => this.properties.set(res.content));
    this.leadService.list().subscribe((list) => this.leads.set(list));
  }

  loadSummary(): void {
    this.financeService.getSummary().subscribe({
      next: (s) => {
        this.summary.set(s);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onParticipantsChange(): void {
    const count = Math.max(1, Number(this.form.controls.participantsCount.value || 1));
    const share = Math.round((100 / count) * 100) / 100;
    this.form.controls.mySharePercent.setValue(share);
    this.form.controls.partnerSplit.setValue(count > 1);
  }

  previewCommission(): number {
    const val = Number(this.form.controls.dealValue.value || 0);
    const rate = Number(this.form.controls.commissionRate.value || 0);
    const share = Number(this.form.controls.mySharePercent.value ?? 100);
    const gross = (val * rate) / 100;
    return (gross * share) / 100;
  }

  barHeight(value: number): number {
    const series = this.summary()?.monthlySeries ?? [];
    const max = Math.max(1, ...series.flatMap((p) => [p.received, p.pending]));
    if (value <= 0) return 4;
    return Math.max(8, Math.round((value / max) * 100));
  }

  onSelectProperty(): void {
    const id = this.form.controls.propertyId.value;
    const prop = this.properties().find((p) => p.id === id);
    if (!prop) return;
    if (this.isTeamMember() || !this.form.controls.title.value) {
      this.form.controls.title.setValue(prop.title);
    }
    if (prop.purpose === 'RENT') {
      this.form.controls.dealType.setValue('RENT');
      if (prop.rentPrice) this.form.controls.dealValue.setValue(prop.rentPrice);
    } else {
      this.form.controls.dealType.setValue('SALE');
      if (prop.salePrice) this.form.controls.dealValue.setValue(prop.salePrice);
    }
  }

  onSelectLead(): void {
    const id = this.form.controls.leadId.value;
    const lead = this.leads().find((l) => l.id === id);
    if (lead && !this.form.controls.clientName.value) {
      this.form.controls.clientName.setValue(lead.name);
    }
  }

  saveDeal(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    this.financeService
      .createDeal({
        title: raw.title!,
        dealType: raw.dealType!,
        propertyId: raw.propertyId || null,
        leadId: raw.leadId || null,
        clientName: raw.clientName || null,
        dealValue: Number(raw.dealValue),
        commissionRate: Number(raw.commissionRate),
        partnerSplit: (raw.participantsCount || 1) > 1,
        participantsCount: Math.max(1, Number(raw.participantsCount || 1)),
        mySharePercent: Number(raw.mySharePercent ?? 100),
        status: raw.status || 'PENDING',
        closedAt: raw.closedAt!,
        notes: raw.notes || null,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.showForm.set(false);
          this.form.reset({
            dealType: 'SALE',
            commissionRate: 6,
            partnerSplit: false,
            status: 'PENDING',
            closedAt: new Date().toISOString().slice(0, 10),
          });
          this.ui.success('Fechamento registrado com sucesso!');
          this.loadSummary();
        },
        error: () => {
          this.saving.set(false);
          this.ui.error('Não foi possível registrar o fechamento.');
        },
      });
  }

  toggleStatus(deal: Deal): void {
    const next: DealStatus = deal.status === 'RECEIVED' ? 'PENDING' : 'RECEIVED';
    this.financeService.updateStatus(deal.id, next).subscribe({
      next: () => {
        this.ui.success(next === 'RECEIVED' ? 'Comissão marcada como recebida!' : 'Comissão marcada como pendente.');
        this.loadSummary();
      },
      error: () => this.ui.error('Não foi possível atualizar o status.'),
    });
  }

  async deleteDeal(deal: Deal): Promise<void> {
    const ok = await this.ui.confirm({
      title: 'Excluir fechamento',
      message: `Tem certeza que deseja excluir "${deal.title}" do histórico financeiro?`,
      confirmLabel: 'Excluir',
      danger: true,
    });
    if (!ok) return;
    this.financeService.deleteDeal(deal.id).subscribe({
      next: () => {
        this.ui.success('Fechamento excluído.');
        this.loadSummary();
      },
      error: () => this.ui.error('Não foi possível excluir o fechamento.'),
    });
  }

  toggleEditGoal(): void {
    if (!this.editingGoal()) {
      this.goalInput = this.summary()?.monthlyGoal ?? null;
    }
    this.editingGoal.set(!this.editingGoal());
  }

  saveGoal(): void {
    this.financeService.updateGoal(this.goalInput).subscribe({
      next: () => {
        this.editingGoal.set(false);
        this.ui.success('Meta mensal atualizada!');
        this.loadSummary();
      },
      error: () => this.ui.error('Não foi possível salvar a meta.'),
    });
  }
}
