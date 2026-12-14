import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Broker, BrokerPlan, BrokerRole, ProblemDetail } from '../../../core/models/auth.models';
import { AdminBrokerService } from '../../../core/services/admin-broker.service';
import { AuthService } from '../../../core/services/auth.service';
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

      @if (adminTab() === 'integrations') {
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
      <div class="bg-white border border-slate-200 rounded-sm shadow-xs overflow-x-auto">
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
  private readonly ui = inject(UiFeedbackService);
  readonly auth = inject(AuthService);

  readonly brokers = signal<Broker[]>([]);
  readonly adminTab = signal<'subscribers' | 'integrations'>('subscribers');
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
    return list.reduce((sum, b) => {
      if (b.plan === 'ESSENTIAL') return sum + 69;
      if (b.plan === 'PRO') return sum + 149;
      if (b.plan === 'ENTERPRISE') return sum + 299;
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
