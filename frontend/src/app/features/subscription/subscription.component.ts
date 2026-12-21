import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AlertTriangle, Check, CreditCard, ExternalLink, LucideAngularModule } from 'lucide-angular';
import { BrokerPlan, ProblemDetail } from '../../core/models/auth.models';
import { AuthService } from '../../core/services/auth.service';
import { SubscriptionInfo, SubscriptionService } from '../../core/services/subscription.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { formatCpfCnpj } from '../../core/utils/phone-mask.util';
import { AppSelectComponent, SelectOption } from '../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe, LucideAngularModule, AppSelectComponent],
  template: `
    <div class="max-w-5xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Minha Assinatura</h1>
        <div class="flex items-center gap-2 mt-1.5">
          <span class="w-12 h-[2px] bg-[#CFA041]"></span>
          <span class="text-xs text-slate-500">Gerencie seu plano Kaza, faturas e forma de pagamento via Asaas</span>
        </div>
      </div>

      @if (loading()) {
        <div class="space-y-4">
          <div class="bg-white border border-slate-200 rounded-sm h-32 animate-pulse"></div>
          <div class="grid md:grid-cols-3 gap-4">
            @for (n of [1, 2, 3]; track n) {
              <div class="bg-white border border-slate-200 rounded-sm h-64 animate-pulse"></div>
            }
          </div>
        </div>
      } @else if (info(); as sub) {
        <!-- Current Subscription Status Card -->
        <div class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2.5 flex-wrap">
              <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">Plano Atual:</span>
              <span class="text-lg font-bold text-[#1B2430]">{{ planLabel(sub.plan) }}</span>
              <span
                class="px-2.5 py-0.5 rounded-sm text-[11px] font-semibold uppercase"
                [class]="statusClass(sub.status)"
              >
                {{ statusLabel(sub.status) }}
              </span>
            </div>
            <div class="text-sm text-slate-600">
              Valor mensal: <strong class="text-[#1B2430]">{{ sub.monthlyPrice | currency:'BRL':'symbol':'1.2-2' }}</strong>
              @if (sub.nextDueDate) {
                <span class="mx-2 text-slate-300">•</span>
                <span>Próximo vencimento: <strong>{{ sub.nextDueDate | date:'dd/MM/yyyy' }}</strong></span>
              }
            </div>
            @if (sub.status === 'OVERDUE') {
              <div class="inline-flex items-center gap-1.5 text-xs text-rose-700 font-medium pt-1">
                <lucide-icon [img]="AlertTriangle" class="w-4 h-4" />
                Fatura em atraso. Regularize dentro da carência de {{ sub.overdueGraceDays }} dias para evitar o bloqueio da conta.
              </div>
            }
          </div>

          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            @if (sub.paymentLink) {
              <a
                [href]="sub.paymentLink"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                <lucide-icon [img]="ExternalLink" class="w-4 h-4" />
                Pagar / Ver Fatura
              </a>
            }
            @if (sub.status !== 'CANCELLED' && sub.paymentLink) {
              <button
                type="button"
                (click)="cancelSubscription()"
                class="px-4 py-2.5 rounded-sm border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Cancelar Assinatura
              </button>
            }
          </div>
        </div>

        <!-- Choose / Upgrade Plan -->
        <div class="grid md:grid-cols-3 gap-5">
          @for (p of plans; track p.key) {
            <div
              (click)="selectedPlan = p.key"
              class="bg-white border rounded-sm p-6 shadow-xs flex flex-col justify-between space-y-5 cursor-pointer transition-all"
              [class]="selectedPlan === p.key ? 'border-2 border-[#CFA041] ring-2 ring-[#CFA041]/15' : 'border-slate-200 hover:border-slate-300'"
            >
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm font-bold uppercase tracking-wider text-[#1B2430]">{{ p.name }}</span>
                  @if (sub.plan === p.key) {
                    <span class="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">Atual</span>
                  }
                </div>
                <div class="flex items-baseline gap-1">
                  <span class="text-3xl font-extrabold text-[#1B2430]">{{ p.price | currency:'BRL':'symbol':'1.0-0' }}</span>
                  <span class="text-xs text-slate-500">/mês</span>
                </div>
                <p class="text-xs text-slate-500">{{ p.description }}</p>
                <ul class="space-y-2 pt-2 border-t border-slate-100">
                  @for (feat of p.features; track feat) {
                    <li class="flex items-start gap-2 text-xs text-slate-700">
                      <lucide-icon [img]="Check" class="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{{ feat }}</span>
                    </li>
                  }
                </ul>
              </div>

              <div
                class="w-full py-2 rounded-sm text-center text-xs font-semibold uppercase tracking-wider"
                [class]="selectedPlan === p.key ? 'bg-[#1B2430] text-[#CFA041]' : 'bg-slate-100 text-slate-600'"
              >
                {{ selectedPlan === p.key ? 'Plano Selecionado' : 'Selecionar' }}
              </div>
            </div>
          }
        </div>

        <!-- Billing Checkout Box -->
        <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
          <div class="flex items-center gap-2">
            <lucide-icon [img]="CreditCard" class="w-5 h-5 text-[#CFA041]" />
            <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">
              Ativar ou Alterar Assinatura ({{ sub.trialDays }} dias grátis)
            </h2>
          </div>

          <div class="grid sm:grid-cols-3 gap-4 items-end">
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">CPF ou CNPJ *</label>
              <input
                type="text"
                [(ngModel)]="cpfCnpj"
                (input)="onCpfCnpjInput($event)"
                maxlength="18"
                placeholder="000.000.000-00"
                class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
              />
            </div>

            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Forma de Pagamento</label>
              <app-select [(ngModel)]="billingType" [options]="billingOptions" />
            </div>

            <button
              type="button"
              [disabled]="saving() || !cpfCnpj.trim()"
              (click)="startCheckout()"
              class="h-10 px-5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {{ saving() ? 'Gerando assinatura...' : 'Assinar ' + planLabel(selectedPlan) }}
            </button>
          </div>
          <p class="text-[11px] text-slate-400">
            Você tem <strong>{{ sub.trialDays }} dias grátis</strong> antes do primeiro vencimento e <strong>{{ sub.overdueGraceDays }} dias de carência</strong> em caso de atraso. Pagamento processado com segurança pelo Asaas.
          </p>
        </div>
      }
    </div>
  `,
})
export class SubscriptionComponent implements OnInit {
  private readonly subscriptionService = inject(SubscriptionService);
  private readonly auth = inject(AuthService);
  private readonly ui = inject(UiFeedbackService);

  readonly CreditCard = CreditCard;
  readonly Check = Check;
  readonly ExternalLink = ExternalLink;
  readonly AlertTriangle = AlertTriangle;

  readonly info = signal<SubscriptionInfo | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);

  selectedPlan: BrokerPlan = 'PRO';
  cpfCnpj = '';
  billingType = 'UNDEFINED';

  readonly billingOptions: SelectOption[] = [
    { value: 'UNDEFINED', label: 'Escolher no link (Pix, Boleto ou Cartão)' },
    { value: 'PIX', label: 'Pix' },
    { value: 'CREDIT_CARD', label: 'Cartão de Crédito' },
    { value: 'BOLETO', label: 'Boleto Bancário' },
  ];

  readonly plans: { key: BrokerPlan; name: string; price: number; description: string; features: string[] }[] = [
    {
      key: 'ESSENTIAL',
      name: 'Essencial',
      price: 69,
      description: 'Ideal para corretor autônomo começando.',
      features: ['Até 300 imóveis ativos', 'Portal público padrão Kaza', 'Lista de leads e agenda de visitas'],
    },
    {
      key: 'PRO',
      name: 'Profissional',
      price: 149,
      description: 'CRM completo + portal com a sua marca.',
      features: ['Imóveis ilimitados', 'Portal White-Label + domínio próprio', 'Funil Kanban + Match Automático', 'Financeiro & Comissões'],
    },
    {
      key: 'ENTERPRISE',
      name: 'Imobiliária',
      price: 299,
      description: 'Para imobiliárias com equipe de corretores.',
      features: ['Tudo do plano Profissional', 'Gestão de equipe multi-corretor', 'Portal unificado da imobiliária', 'Controle de comissões da equipe'],
    },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.subscriptionService.getMe().subscribe({
      next: (res) => {
        this.info.set(res);
        this.selectedPlan = res.plan;
        this.cpfCnpj = res.cpfCnpj ? formatCpfCnpj(res.cpfCnpj) : '';
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onCpfCnpjInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatCpfCnpj(input.value);
    input.value = formatted;
    this.cpfCnpj = formatted;
  }

  startCheckout(): void {
    if (this.saving() || !this.cpfCnpj.trim()) return;
    this.saving.set(true);
    this.subscriptionService.checkout(this.selectedPlan, this.cpfCnpj, this.billingType).subscribe({
      next: (res) => {
        this.saving.set(false);
        this.info.set(res);
        this.auth.refreshMe().subscribe();
        this.ui.success('Assinatura criada! Você tem 5 dias grátis antes da primeira cobrança.');
        if (res.paymentLink) {
          window.open(res.paymentLink, '_blank', 'noopener');
        }
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        const problem = err.error as ProblemDetail | undefined;
        this.ui.error(problem?.detail || 'Não foi possível criar a assinatura no Asaas.');
      },
    });
  }

  async cancelSubscription(): Promise<void> {
    const ok = await this.ui.confirm({
      title: 'Cancelar assinatura',
      message: 'Tem certeza que deseja cancelar sua assinatura recorrente no Asaas?',
      confirmLabel: 'Cancelar assinatura',
      danger: true,
    });
    if (!ok) return;

    this.subscriptionService.cancel().subscribe({
      next: (res) => {
        this.info.set(res);
        this.ui.info('Assinatura cancelada.');
      },
      error: () => this.ui.error('Não foi possível cancelar a assinatura.'),
    });
  }

  planLabel(plan: BrokerPlan): string {
    return plan === 'ESSENTIAL' ? 'Essencial' : plan === 'PRO' ? 'Profissional' : 'Imobiliária';
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      TRIAL: 'Período de Teste',
      ACTIVE: 'Ativa',
      OVERDUE: 'Em Atraso',
      CANCELLED: 'Cancelada',
    };
    return map[status] || status;
  }

  statusClass(status: string): string {
    if (status === 'ACTIVE') return 'bg-emerald-100 text-emerald-800';
    if (status === 'TRIAL') return 'bg-amber-100 text-amber-800';
    if (status === 'OVERDUE') return 'bg-rose-100 text-rose-800';
    return 'bg-slate-100 text-slate-600';
  }
}
