import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Broker, BrokerPlan, BrokerRole, ProblemDetail } from '../../../core/models/auth.models';
import { AdminBrokerService } from '../../../core/services/admin-broker.service';
import { AuthService } from '../../../core/services/auth.service';
import { PlanPricingItem, PlanPricingService } from '../../../core/services/plan-pricing.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { formatPhoneBR } from '../../../core/utils/phone-mask.util';
import { AppSelectComponent, SelectOption } from '../../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-admin-brokers',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, DatePipe, CurrencyPipe, AppSelectComponent],
  template: `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Painel Super Admin (SaaS)</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">Gestão global de corretores, imobiliárias, planos e acessos</span>
          </div>
        </div>

        <button
          type="button"
          (click)="showForm.set(!showForm())"
          class="px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          {{ showForm() ? 'Fechar' : '+ Novo Corretor' }}
        </button>
      </div>

      @if (showForm()) {
        <form [formGroup]="form" (ngSubmit)="createBroker()" class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 shadow-xs space-y-4">
          <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Criar conta de corretor</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Nome *</label>
              <input formControlName="name" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">E-mail *</label>
              <input type="email" formControlName="email" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Senha temporária (mín. 8) *</label>
              <input type="text" formControlName="password" placeholder="Ex: corretor123" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">WhatsApp</label>
              <input formControlName="phone" (input)="onPhoneInput($event)" maxlength="15" placeholder="(18) 99999-9999" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">CRECI</label>
              <input formControlName="creci" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Plano</label>
              <app-select formControlName="plan" [options]="planOptions" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Perfil</label>
              <app-select formControlName="role" [options]="roleOptions" />
            </div>
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" (click)="showForm.set(false)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">Cancelar</button>
            <button type="submit" [disabled]="saving() || form.invalid" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer">
              {{ saving() ? 'Criando...' : 'Criar conta' }}
            </button>
          </div>
        </form>
      }

      <!-- SaaS Overview KPI Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Contas Ativas</div>
          <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ activeCount() }} / {{ brokers().length }}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Plano Essencial</div>
          <div class="text-2xl font-bold text-slate-700 mt-1">{{ planCounts().essential }}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Pro / Imobiliária</div>
          <div class="text-2xl font-bold text-[#CFA041] mt-1">{{ planCounts().pro }} Pro · {{ planCounts().enterprise }} Imob.</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">MRR Estimado</div>
          <div class="text-2xl font-bold text-emerald-700 mt-1">{{ estimatedMrr() | currency:'BRL':'symbol':'1.0-0' }}</div>
        </div>
      </div>

      <!-- SaaS Admin Tabs -->
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
        <div class="flex gap-2">
          <button
            type="button"
            (click)="adminTab.set('subscribers')"
            class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
            [class]="adminTab() === 'subscribers' ? 'border-[#CFA041] text-[#1B2430] bg-white' : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
          >
            Assinantes &amp; Planos
          </button>
          <button
            type="button"
            (click)="adminTab.set('plans')"
            class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
            [class]="adminTab() === 'plans' ? 'border-[#CFA041] text-[#1B2430] bg-white' : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
          >
            Planos &amp; Calculadora
          </button>
          <button
            type="button"
            (click)="adminTab.set('integrations')"
            class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
            [class]="adminTab() === 'integrations' ? 'border-[#CFA041] text-[#1B2430] bg-white' : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
          >
            Integrações &amp; Chaves de API
          </button>
        </div>

        @if (adminTab() === 'subscribers') {
          <div class="flex items-center gap-1.5 pb-2">
            <button
              type="button"
              (click)="statusFilter.set('ALL')"
              class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase cursor-pointer"
              [class]="statusFilter() === 'ALL' ? 'bg-[#1B2430] text-white' : 'bg-slate-100 text-slate-600'"
            >
              Todos ({{ brokers().length }})
            </button>
            <button
              type="button"
              (click)="statusFilter.set('ACTIVE')"
              class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase cursor-pointer"
              [class]="statusFilter() === 'ACTIVE' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'"
            >
              Ativos ({{ activeCount() }})
            </button>
            <button
              type="button"
              (click)="statusFilter.set('INACTIVE')"
              class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase cursor-pointer"
              [class]="statusFilter() === 'INACTIVE' ? 'bg-rose-700 text-white' : 'bg-slate-100 text-slate-600'"
            >
              Cancelados / Inativos ({{ brokers().length - activeCount() }})
            </button>
          </div>
        }
      </div>

      @if (adminTab() === 'plans') {
        <div class="space-y-6">
          <!-- 1. Plan Prices Editor (synced with Landing Page) -->
          <div class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 shadow-xs space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 class="text-base font-semibold text-[#1B2430]">Valores dos Planos (Página Inicial)</h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  Os valores salvos aqui atualizam automaticamente os planos exibidos na página inicial e o cálculo do MRR.
                </p>
              </div>
              <button
                type="button"
                (click)="savePlanPricing()"
                [disabled]="savingPlans()"
                class="px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer shrink-0"
              >
                {{ savingPlans() ? 'Salvando...' : 'Salvar valores dos planos' }}
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
              @for (p of editablePlans(); track p.planKey) {
                <div class="rounded-sm border border-slate-200 bg-[#F6F7F9]/70 p-5 space-y-4">
                  <div class="flex items-center justify-between">
                    <h3 class="text-sm font-bold uppercase tracking-wider text-[#1B2430]">{{ p.displayName }}</h3>
                    <span class="text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-white border border-slate-200 text-slate-600">
                      {{ p.planKey }}
                    </span>
                  </div>

                  <div class="space-y-3">
                    <div class="space-y-1">
                      <label class="text-[11px] font-semibold uppercase text-slate-600">Valor Mensal (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        [ngModel]="p.monthlyPrice"
                        (ngModelChange)="updateEditablePlan(p.planKey, 'monthlyPrice', +$event || 0)"
                        class="w-full h-10 px-3 rounded-sm border border-slate-300 bg-white text-sm font-semibold text-[#1B2430] focus:outline-none focus:border-[#CFA041]"
                      />
                    </div>

                    <div class="space-y-1">
                      <label class="text-[11px] font-semibold uppercase text-slate-600">Valor no Plano Anual (R$/mês)</label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        [ngModel]="p.yearlyPrice"
                        (ngModelChange)="updateEditablePlan(p.planKey, 'yearlyPrice', +$event || 0)"
                        class="w-full h-10 px-3 rounded-sm border border-slate-300 bg-white text-sm font-semibold text-[#1B2430] focus:outline-none focus:border-[#CFA041]"
                      />
                    </div>

                    <label class="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        [ngModel]="p.customQuote"
                        (ngModelChange)="updateEditablePlan(p.planKey, 'customQuote', !!$event)"
                        class="accent-[#CFA041]"
                      />
                      <span>Exibir como <strong>"Sob consulta"</strong> na página inicial</span>
                    </label>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- 2. Revenue Goal Calculator -->
          <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-6">
            <div class="border-b border-slate-100 pb-4">
              <h2 class="text-base font-semibold text-[#1B2430]">Calculadora de Meta de Faturamento (MRR)</h2>
              <p class="text-xs text-slate-500 mt-0.5">
                Simule quanto precisa cobrar em cada plano e quantos assinantes são necessários para bater sua meta mensal.
              </p>
            </div>

            <!-- Target Income + Quick Presets + Progress -->
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
              <div class="lg:col-span-5 space-y-2">
                <label class="text-xs font-semibold uppercase tracking-wider text-slate-600 block">
                  Meta de Renda Mensal (R$)
                </label>
                <input
                  type="number"
                  min="1000"
                  step="1000"
                  [ngModel]="targetRevenue()"
                  (ngModelChange)="targetRevenue.set(+$event || 0)"
                  class="w-full h-12 px-4 rounded-sm border-2 border-[#CFA041] text-xl font-bold text-[#1B2430] focus:outline-none"
                />
                <div class="flex flex-wrap gap-1.5">
                  @for (preset of revenuePresets; track preset) {
                    <button
                      type="button"
                      (click)="targetRevenue.set(preset)"
                      class="px-2.5 py-1 rounded-sm text-[11px] font-semibold border cursor-pointer transition-colors"
                      [class]="targetRevenue() === preset
                        ? 'bg-[#1B2430] text-[#CFA041] border-[#1B2430]'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#CFA041]'"
                    >
                      {{ preset | currency:'BRL':'symbol':'1.0-0' }}
                    </button>
                  }
                </div>
              </div>

              <div class="lg:col-span-7 rounded-sm bg-[#F6F7F9] border border-slate-200 p-4 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span class="font-semibold text-slate-600">
                    MRR atual: <strong class="text-emerald-700">{{ estimatedMrr() | currency:'BRL':'symbol':'1.0-0' }}</strong>
                  </span>
                  <span class="font-semibold text-[#1B2430]">
                    Faltam: <strong>{{ remainingRevenue() | currency:'BRL':'symbol':'1.0-0' }}</strong> ({{ revenueProgressPct() }}%)
                  </span>
                </div>
                <div class="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div class="h-full bg-[#CFA041] transition-all duration-300" [style.width.%]="revenueProgressPct()"></div>
                </div>
                <div class="flex flex-wrap justify-between text-[11px] text-slate-500">
                  <span>Meta anual (ARR): <strong>{{ targetRevenue() * 12 | currency:'BRL':'symbol':'1.0-0' }}</strong></span>
                  <span>Usando os valores mensais configurados acima</span>
                </div>
              </div>
            </div>

            <!-- Scenario A: Mix of Plans -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div class="rounded-sm border border-slate-200 p-5 space-y-4">
                <div>
                  <h3 class="text-xs font-bold uppercase tracking-wider text-[#1B2430]">
                    Cenário 1 — Quantos assinantes preciso? (Mix de Planos)
                  </h3>
                  <p class="text-xs text-slate-500 mt-0.5">
                    Ajuste a proporção estimada de clientes em cada plano (total: {{ mixTotalPct() }}%):
                  </p>
                </div>

                <div class="space-y-3">
                  <div class="space-y-1">
                    <div class="flex justify-between text-xs">
                      <span class="font-semibold text-slate-700">Essencial ({{ planPrice('ESSENTIAL') | currency:'BRL':'symbol':'1.0-0' }})</span>
                      <span class="font-bold text-[#1B2430]">{{ mixEssentialPct() }}%</span>
                    </div>
                    <input type="range" min="0" max="100" step="5" [ngModel]="mixEssentialPct()" (ngModelChange)="mixEssentialPct.set(+$event)" class="w-full accent-[#1B2430]" />
                  </div>

                  <div class="space-y-1">
                    <div class="flex justify-between text-xs">
                      <span class="font-semibold text-slate-700">Profissional ({{ planPrice('PRO') | currency:'BRL':'symbol':'1.0-0' }})</span>
                      <span class="font-bold text-[#CFA041]">{{ mixProPct() }}%</span>
                    </div>
                    <input type="range" min="0" max="100" step="5" [ngModel]="mixProPct()" (ngModelChange)="mixProPct.set(+$event)" class="w-full accent-[#CFA041]" />
                  </div>

                  <div class="space-y-1">
                    <div class="flex justify-between text-xs">
                      <span class="font-semibold text-slate-700">Imobiliária ({{ planPrice('ENTERPRISE') | currency:'BRL':'symbol':'1.0-0' }})</span>
                      <span class="font-bold text-emerald-700">{{ mixEnterprisePct() }}%</span>
                    </div>
                    <input type="range" min="0" max="100" step="5" [ngModel]="mixEnterprisePct()" (ngModelChange)="mixEnterprisePct.set(+$event)" class="w-full accent-emerald-600" />
                  </div>
                </div>

                @if (mixSimulation(); as sim) {
                  <div class="rounded-sm bg-[#1B2430] text-white p-4 space-y-3">
                    <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
                      <div>
                        <span class="text-[11px] uppercase tracking-wider text-slate-400 block">Total necessário</span>
                        <span class="text-2xl font-bold text-[#CFA041]">{{ sim.totalSubscribers }} assinantes</span>
                      </div>
                      <div class="text-right">
                        <span class="text-[11px] uppercase tracking-wider text-slate-400 block">Ticket médio</span>
                        <span class="text-lg font-bold">{{ sim.avgTicket | currency:'BRL':'symbol':'1.0-0' }}</span>
                      </div>
                    </div>

                    <div class="grid grid-cols-3 gap-2 text-center text-xs">
                      <div class="bg-white/10 rounded-sm p-2">
                        <div class="text-slate-300 text-[10px] uppercase">Essencial</div>
                        <div class="text-base font-bold">{{ sim.essentialCount }}</div>
                        <div class="text-[10px] text-slate-400">{{ sim.essentialRevenue | currency:'BRL':'symbol':'1.0-0' }}</div>
                      </div>
                      <div class="bg-white/10 rounded-sm p-2">
                        <div class="text-[#CFA041] text-[10px] uppercase">Profissional</div>
                        <div class="text-base font-bold">{{ sim.proCount }}</div>
                        <div class="text-[10px] text-slate-400">{{ sim.proRevenue | currency:'BRL':'symbol':'1.0-0' }}</div>
                      </div>
                      <div class="bg-white/10 rounded-sm p-2">
                        <div class="text-emerald-400 text-[10px] uppercase">Imobiliária</div>
                        <div class="text-base font-bold">{{ sim.enterpriseCount }}</div>
                        <div class="text-[10px] text-slate-400">{{ sim.enterpriseRevenue | currency:'BRL':'symbol':'1.0-0' }}</div>
                      </div>
                    </div>
                  </div>
                }
              </div>

              <!-- Scenario B: Reverse mode (Given X subscribers, what prices to charge?) -->
              <div class="rounded-sm border border-slate-200 p-5 space-y-4 flex flex-col justify-between">
                <div class="space-y-4">
                  <div>
                    <h3 class="text-xs font-bold uppercase tracking-wider text-[#1B2430]">
                      Cenário 2 — Qual preço cobrar para bater com X assinantes?
                    </h3>
                    <p class="text-xs text-slate-500 mt-0.5">
                      Informe quantos assinantes você quer ter na base para calcular o preço ideal de cada plano:
                    </p>
                  </div>

                  <div class="space-y-1">
                    <label class="text-[11px] font-semibold uppercase text-slate-600">Quantidade desejada de assinantes</label>
                    <input
                      type="number"
                      min="1"
                      step="10"
                      [ngModel]="targetSubscribers()"
                      (ngModelChange)="targetSubscribers.set(+$event || 1)"
                      class="w-full h-11 px-3 rounded-sm border border-slate-300 text-base font-bold text-[#1B2430] focus:outline-none focus:border-[#CFA041]"
                    />
                  </div>

                  @if (reversePricing(); as rev) {
                    <div class="rounded-sm bg-amber-50/70 border border-amber-200 p-4 space-y-3">
                      <div class="flex items-center justify-between text-xs">
                        <span class="text-amber-900 font-semibold">Ticket médio necessário:</span>
                        <span class="text-lg font-bold text-[#1B2430]">{{ rev.requiredAvgTicket | currency:'BRL':'symbol':'1.0-0' }}/mês</span>
                      </div>

                      <div class="grid grid-cols-3 gap-2 text-center text-xs">
                        <div class="bg-white rounded-sm border border-amber-200/80 p-2.5">
                          <div class="text-[10px] uppercase text-slate-500 font-semibold">Essencial</div>
                          <div class="text-sm font-bold text-[#1B2430] mt-0.5">{{ rev.essential | currency:'BRL':'symbol':'1.0-0' }}</div>
                        </div>
                        <div class="bg-white rounded-sm border border-amber-200/80 p-2.5">
                          <div class="text-[10px] uppercase text-[#CFA041] font-semibold">Profissional</div>
                          <div class="text-sm font-bold text-[#1B2430] mt-0.5">{{ rev.pro | currency:'BRL':'symbol':'1.0-0' }}</div>
                        </div>
                        <div class="bg-white rounded-sm border border-amber-200/80 p-2.5">
                          <div class="text-[10px] uppercase text-emerald-700 font-semibold">Imobiliária</div>
                          <div class="text-sm font-bold text-[#1B2430] mt-0.5">{{ rev.enterprise | currency:'BRL':'symbol':'1.0-0' }}</div>
                        </div>
                      </div>

                      <button
                        type="button"
                        (click)="applySuggestedPricing()"
                        class="w-full py-2.5 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Aplicar preços sugeridos nos campos acima
                      </button>
                    </div>
                  }
                </div>

                <!-- Scenario C: Solo plan comparison -->
                <div class="pt-3 border-t border-slate-100 space-y-2">
                  <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Ou se vendesse apenas 1 plano:
                  </span>
                  <div class="grid grid-cols-3 gap-2 text-center text-xs">
                    <div class="p-2 rounded-sm bg-slate-50 border border-slate-200">
                      <div class="text-[10px] text-slate-500">Só Essencial</div>
                      <div class="font-bold text-[#1B2430]">{{ soloSubscribers('ESSENTIAL') }} clientes</div>
                    </div>
                    <div class="p-2 rounded-sm bg-slate-50 border border-slate-200">
                      <div class="text-[10px] text-slate-500">Só Pro</div>
                      <div class="font-bold text-[#CFA041]">{{ soloSubscribers('PRO') }} clientes</div>
                    </div>
                    <div class="p-2 rounded-sm bg-slate-50 border border-slate-200">
                      <div class="text-[10px] text-slate-500">Só Imobiliária</div>
                      <div class="font-bold text-emerald-700">{{ soloSubscribers('ENTERPRISE') }} clientes</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      } @else if (adminTab() === 'integrations') {
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          @for (item of integrations; track item.key) {
            <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-3">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h3 class="text-sm font-bold text-[#1B2430]">{{ item.name }}</h3>
                  <p class="text-xs text-slate-500 mt-0.5">{{ item.description }}</p>
                </div>
                <span
                  class="px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase shrink-0"
                  [class]="apiKeys[item.key] ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'"
                >
                  {{ apiKeys[item.key] ? 'Configurada' : 'Pendente' }}
                </span>
              </div>
              <div class="space-y-1">
                <label class="text-[11px] font-semibold uppercase text-slate-500">Chave / Token ({{ item.envVar }})</label>
                <input
                  type="password"
                  [(ngModel)]="apiKeys[item.key]"
                  [placeholder]="item.placeholder"
                  class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                />
              </div>
              <div class="flex justify-end">
                <button
                  type="button"
                  (click)="saveIntegrationKey(item.key, item.name)"
                  class="px-4 py-2 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Salvar chave
                </button>
              </div>
            </div>
          }
        </div>
      } @else {
      <!-- Brokers Table -->
      <div class="bg-white border border-slate-200 rounded-sm shadow-xs overflow-x-auto lg:overflow-visible pb-20 lg:pb-0">
        <table class="w-full text-sm text-left">
          <thead class="bg-[#F6F7F9] border-b border-slate-200 text-xs uppercase text-slate-600">
            <tr>
              <th class="px-4 py-3">Nome</th>
              <th class="px-4 py-3">E-mail</th>
              <th class="px-4 py-3">Plano</th>
              <th class="px-4 py-3">CRECI / WhatsApp</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Criado em</th>
              <th class="px-4 py-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            @for (b of filteredBrokers(); track b.id) {
              <tr class="hover:bg-slate-50/70">
                <td class="px-4 py-3 font-medium text-[#1B2430]">
                  {{ b.name }}
                  <span class="ml-1.5 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold uppercase bg-slate-100 text-slate-600">
                    {{ b.role }}
                  </span>
                </td>
                <td class="px-4 py-3 text-slate-600">{{ b.email }}</td>
                <td class="px-4 py-3 min-w-[150px]">
                  <app-select
                    [ngModel]="b.plan"
                    [options]="planOptions"
                    (ngModelChange)="changePlanValue(b, $event)"
                  />
                </td>
                <td class="px-4 py-3 text-xs text-slate-500">
                  {{ b.creci || '-' }} {{ b.phone ? '• ' + b.phone : '' }}
                </td>
                <td class="px-4 py-3">
                  <span
                    class="px-2 py-0.5 rounded-sm text-xs font-semibold"
                    [class]="b.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'"
                  >
                    {{ b.active ? 'Ativo' : 'Desativado' }}
                  </span>
                </td>
                <td class="px-4 py-3 text-xs text-slate-500">{{ b.createdAt | date:'dd/MM/yyyy' }}</td>
                <td class="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    (click)="openResetModal(b)"
                    class="px-2.5 py-1 rounded-sm border border-slate-300 hover:border-[#CFA041] text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    Redefinir senha
                  </button>
                  @if (b.id !== auth.broker()?.id) {
                    <button
                      type="button"
                      (click)="toggleStatus(b)"
                      class="px-2.5 py-1 rounded-sm text-xs font-semibold cursor-pointer"
                      [class]="b.active ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'"
                    >
                      {{ b.active ? 'Desativar' : 'Ativar' }}
                    </button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      }

      <!-- Reset Password Modal -->
      @if (resetTarget(); as target) {
        <div class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4" (click)="resetTarget.set(null)">
          <div class="bg-white rounded-sm shadow-2xl border border-slate-200 border-t-4 border-t-[#CFA041] max-w-md w-full p-6 space-y-4" (click)="$event.stopPropagation()">
            <h3 class="text-lg font-semibold text-[#1B2430]">Redefinir senha de {{ target.name }}</h3>
            <p class="text-xs text-slate-500">O corretor será obrigado a escolher uma nova senha no próximo login.</p>
            <input
              type="text"
              [(ngModel)]="resetPasswordValue"
              placeholder="Nova senha temporária (mín. 8 caracteres)"
              class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm"
            />
            <div class="flex justify-end gap-2">
              <button type="button" (click)="resetTarget.set(null)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">Cancelar</button>
              <button
                type="button"
                (click)="confirmResetPassword()"
                [disabled]="resetPasswordValue.length < 8"
                class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer"
              >
                Salvar senha
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminBrokersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminService = inject(AdminBrokerService);
  private readonly planPricingService = inject(PlanPricingService);
  private readonly ui = inject(UiFeedbackService);
  readonly auth = inject(AuthService);

  readonly brokers = signal<Broker[]>([]);
  readonly adminTab = signal<'subscribers' | 'plans' | 'integrations'>('subscribers');
  readonly savingPlans = signal(false);
  readonly editablePlans = signal<PlanPricingItem[]>([
    { planKey: 'ESSENTIAL', displayName: 'Essencial', monthlyPrice: 49, yearlyPrice: 39, customQuote: false },
    { planKey: 'PRO', displayName: 'Profissional', monthlyPrice: 99, yearlyPrice: 79, customQuote: false },
    { planKey: 'ENTERPRISE', displayName: 'Imobiliária', monthlyPrice: 299, yearlyPrice: 249, customQuote: false },
  ]);

  // Revenue goal calculator signals
  readonly revenuePresets = [10000, 30000, 55000, 100000];
  readonly targetRevenue = signal(55000);
  readonly targetSubscribers = signal(250);
  readonly mixEssentialPct = signal(40);
  readonly mixProPct = signal(45);
  readonly mixEnterprisePct = signal(15);

  readonly mixTotalPct = computed(
    () => this.mixEssentialPct() + this.mixProPct() + this.mixEnterprisePct(),
  );

  readonly remainingRevenue = computed(() => Math.max(0, this.targetRevenue() - this.estimatedMrr()));

  readonly revenueProgressPct = computed(() => {
    const target = this.targetRevenue();
    if (target <= 0) return 0;
    return Math.min(100, Math.round((this.estimatedMrr() / target) * 100));
  });

  readonly mixSimulation = computed(() => {
    const target = this.targetRevenue();
    const totalWeight = this.mixTotalPct();
    if (target <= 0 || totalWeight <= 0) return null;

    const wE = this.mixEssentialPct() / totalWeight;
    const wP = this.mixProPct() / totalWeight;
    const wEnt = this.mixEnterprisePct() / totalWeight;

    const pE = this.planPrice('ESSENTIAL');
    const pP = this.planPrice('PRO');
    const pEnt = this.planPrice('ENTERPRISE');

    const avgTicket = wE * pE + wP * pP + wEnt * pEnt;
    if (avgTicket <= 0) return null;

    const totalSubscribers = Math.ceil(target / avgTicket);
    const essentialCount = Math.round(totalSubscribers * wE);
    const enterpriseCount = Math.round(totalSubscribers * wEnt);
    const proCount = Math.max(0, totalSubscribers - essentialCount - enterpriseCount);

    return {
      totalSubscribers,
      avgTicket,
      essentialCount,
      proCount,
      enterpriseCount,
      essentialRevenue: essentialCount * pE,
      proRevenue: proCount * pP,
      enterpriseRevenue: enterpriseCount * pEnt,
    };
  });

  readonly reversePricing = computed(() => {
    const target = this.targetRevenue();
    const subs = Math.max(1, this.targetSubscribers());
    const requiredAvgTicket = target / subs;

    const totalWeight = this.mixTotalPct() || 100;
    const wE = (this.mixEssentialPct() || 0) / totalWeight;
    const wP = (this.mixProPct() || 0) / totalWeight;
    const wEnt = (this.mixEnterprisePct() || 0) / totalWeight;

    // Preserve relative price ratios (default 1 : 2 : 5 if current prices are 0)
    const curE = this.planPrice('ESSENTIAL') || 49;
    const curP = this.planPrice('PRO') || 99;
    const curEnt = this.planPrice('ENTERPRISE') || 299;
    const curWeighted = wE * curE + wP * curP + wEnt * curEnt || 1;
    const factor = requiredAvgTicket / curWeighted;

    return {
      requiredAvgTicket,
      essential: Math.max(1, Math.round(curE * factor)),
      pro: Math.max(1, Math.round(curP * factor)),
      enterprise: Math.max(1, Math.round(curEnt * factor)),
    };
  });
  readonly statusFilter = signal<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  readonly filteredBrokers = computed(() => {
    const f = this.statusFilter();
    if (f === 'ACTIVE') return this.brokers().filter((b) => b.active);
    if (f === 'INACTIVE') return this.brokers().filter((b) => !b.active);
    return this.brokers();
  });
  readonly integrations = [
    { key: 'payment', name: 'Gateway de Pagamento (Asaas / Stripe)', description: 'Cobrança recorrente de assinaturas Pix e Cartão.', envVar: 'ASAAS_API_KEY', placeholder: '$aact_...' },
    { key: 'email', name: 'E-mail Transacional (Resend)', description: 'Envio de alertas de novos leads e recuperação de senha.', envVar: 'RESEND_API_KEY', placeholder: 're_...' },
    { key: 'ai', name: 'Inteligência Artificial (Google Gemini)', description: 'Geração de descrições de anúncios e busca inteligente.', envVar: 'GEMINI_API_KEY', placeholder: 'AIza...' },
    { key: 'cloudinary', name: 'Storage de Imagens (Cloudinary)', description: 'Hospedagem otimizada das fotos dos imóveis e portais.', envVar: 'CLOUDINARY_CLOUD_NAME', placeholder: 'seu-cloud-name' },
  ];
  apiKeys: Record<string, string> = {};

  saveIntegrationKey(key: string, name: string): void {
    localStorage.setItem(`kaza_admin_key_${key}`, this.apiKeys[key] || '');
    this.ui.success(`Configuração de ${name} salva!`);
  }
  readonly activeCount = computed(() => this.brokers().filter((b) => b.active).length);
  readonly planCounts = computed(() => {
    const list = this.brokers().filter((b) => b.role !== 'ADMIN' && !b.agencyId);
    return {
      essential: list.filter((b) => b.plan === 'ESSENTIAL').length,
      pro: list.filter((b) => b.plan === 'PRO').length,
      enterprise: list.filter((b) => b.plan === 'ENTERPRISE').length,
    };
  });
  readonly estimatedMrr = computed(() => {
    const list = this.brokers().filter((b) => b.active && b.role !== 'ADMIN' && !b.agencyId);
    const pE = this.planPrice('ESSENTIAL');
    const pP = this.planPrice('PRO');
    const pEnt = this.planPrice('ENTERPRISE');
    return list.reduce((sum, b) => {
      if (b.plan === 'ESSENTIAL') return sum + pE;
      if (b.plan === 'PRO') return sum + pP;
      if (b.plan === 'ENTERPRISE') return sum + pEnt;
      return sum;
    }, 0);
  });
  readonly planOptions: SelectOption[] = [
    { value: 'ESSENTIAL', label: 'Essencial' },
    { value: 'PRO', label: 'Profissional' },
    { value: 'ENTERPRISE', label: 'Imobiliária' },
  ];
  readonly roleOptions: SelectOption[] = [
    { value: 'BROKER', label: 'Corretor' },
    { value: 'ADMIN', label: 'Admin' },
  ];

  changePlanValue(broker: Broker, nextPlan: string): void {
    const plan = nextPlan as BrokerPlan;
    if (plan === broker.plan) return;
    this.adminService.updatePlan(broker.id, plan).subscribe({
      next: () => {
        this.ui.success(`Plano de ${broker.name} atualizado.`);
        this.loadBrokers();
      },
      error: () => this.ui.error('Não foi possível alterar o plano.'),
    });
  }
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly resetTarget = signal<Broker | null>(null);
  resetPasswordValue = '';

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: [''],
    creci: [''],
    role: ['BROKER' as BrokerRole],
    plan: ['PRO' as BrokerPlan],
  });

  ngOnInit(): void {
    this.loadBrokers();
    this.loadPlanPricing();
  }

  planPrice(key: BrokerPlan): number {
    return this.editablePlans().find((p) => p.planKey === key)?.monthlyPrice ?? 0;
  }

  soloSubscribers(key: BrokerPlan): number {
    const price = this.planPrice(key);
    if (price <= 0) return 0;
    return Math.ceil(this.targetRevenue() / price);
  }

  updateEditablePlan(key: BrokerPlan, field: 'monthlyPrice' | 'yearlyPrice' | 'customQuote', value: number | boolean): void {
    this.editablePlans.update((list) =>
      list.map((p) => (p.planKey === key ? { ...p, [field]: value } : p)),
    );
  }

  applySuggestedPricing(): void {
    const rev = this.reversePricing();
    this.editablePlans.update((list) =>
      list.map((p) => {
        const monthly =
          p.planKey === 'ESSENTIAL' ? rev.essential : p.planKey === 'PRO' ? rev.pro : rev.enterprise;
        return {
          ...p,
          monthlyPrice: monthly,
          yearlyPrice: Math.max(1, Math.round(monthly * 0.8)),
        };
      }),
    );
    this.ui.info('Preços sugeridos aplicados nos campos acima. Clique em "Salvar valores dos planos" para confirmar.');
  }

  loadPlanPricing(): void {
    this.planPricingService.listPublic().subscribe({
      next: (plans) => {
        if (plans.length > 0) {
          this.editablePlans.set(plans);
        }
      },
    });
  }

  savePlanPricing(): void {
    if (this.savingPlans()) return;
    this.savingPlans.set(true);
    const payload = this.editablePlans().map((p) => ({
      planKey: p.planKey,
      monthlyPrice: Number(p.monthlyPrice) || 0,
      yearlyPrice: Number(p.yearlyPrice) || 0,
      customQuote: p.customQuote,
    }));
    this.planPricingService.updateAdmin(payload).subscribe({
      next: (saved) => {
        this.savingPlans.set(false);
        this.editablePlans.set(saved);
        this.ui.success('Valores dos planos atualizados na página inicial!');
      },
      error: (err: HttpErrorResponse) => {
        this.savingPlans.set(false);
        const problem = err.error as ProblemDetail | undefined;
        this.ui.error(problem?.detail || 'Não foi possível salvar os valores dos planos.');
      },
    });
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneBR(input.value);
    input.value = formatted;
    this.form.controls.phone.setValue(formatted, { emitEvent: false });
  }

  loadBrokers(): void {
    this.adminService.list().subscribe((res) => this.brokers.set(res.content));
  }

  createBroker(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    this.adminService
      .create({
        name: raw.name,
        email: raw.email,
        password: raw.password,
        phone: raw.phone || null,
        creci: raw.creci || null,
        role: raw.role,
        plan: raw.plan,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.form.reset({ role: 'BROKER' });
          this.showForm.set(false);
          this.ui.success('Conta de corretor criada com sucesso!');
          this.loadBrokers();
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          const problem = err.error as ProblemDetail | undefined;
          this.ui.error(problem?.detail || 'Não foi possível criar o corretor.');
        },
      });
  }

  changePlan(broker: Broker, event: Event): void {
    const plan = (event.target as HTMLSelectElement).value as BrokerPlan;
    this.adminService.updatePlan(broker.id, plan).subscribe({
      next: () => {
        this.ui.success(`Plano de ${broker.name} alterado para ${plan}!`);
        this.loadBrokers();
      },
      error: () => this.ui.error('Não foi possível alterar o plano.'),
    });
  }

  async toggleStatus(broker: Broker): Promise<void> {
    const action = broker.active ? 'desativar' : 'reativar';
    const confirmed = await this.ui.confirm({
      title: broker.active ? 'Desativar corretor' : 'Ativar corretor',
      message: `Deseja ${action} a conta de ${broker.name}?`,
      confirmLabel: broker.active ? 'Desativar' : 'Ativar',
      danger: broker.active,
    });
    if (!confirmed) return;

    this.adminService.updateStatus(broker.id, !broker.active).subscribe({
      next: () => {
        this.ui.success(`Corretor ${broker.active ? 'desativado' : 'ativado'} com sucesso.`);
        this.loadBrokers();
      },
      error: () => this.ui.error('Não foi possível alterar o status.'),
    });
  }

  openResetModal(broker: Broker): void {
    this.resetPasswordValue = '';
    this.resetTarget.set(broker);
  }

  confirmResetPassword(): void {
    const target = this.resetTarget();
    if (!target || this.resetPasswordValue.length < 8) return;
    this.adminService.resetPassword(target.id, this.resetPasswordValue).subscribe({
      next: () => {
        this.resetTarget.set(null);
        this.ui.success(`Senha de ${target.name} redefinida!`);
      },
      error: () => this.ui.error('Não foi possível redefinir a senha.'),
    });
  }
}
