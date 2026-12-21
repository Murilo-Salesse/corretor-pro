import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ArrowLeft, Check, LucideAngularModule, ShieldCheck } from 'lucide-angular';
import { BrokerPlan, ProblemDetail } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { formatCpfCnpj, formatPhoneBR } from '../../../core/utils/phone-mask.util';
import { AppSelectComponent, SelectOption } from '../../../shared/components/app-select/app-select.component';
import { BrandLogoComponent } from '../../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule, BrandLogoComponent, AppSelectComponent],
  template: `
    <div class="min-h-screen bg-[#F6F7F9] flex flex-col">
      <!-- Top Bar -->
      <header class="bg-[#1B2430] py-4 px-4 sm:px-6">
        <div class="max-w-7xl mx-auto flex items-center justify-between">
          <a routerLink="/login" class="hover:opacity-90 transition-opacity">
            <app-brand-logo theme="dark" size="sm" />
          </a>
          <a routerLink="/login" class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-[#CFA041] transition-colors">
            <lucide-icon [img]="ArrowLeft" class="w-3.5 h-3.5" />
            Já tenho conta
          </a>
        </div>
      </header>

      <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-12">
        <div class="grid lg:grid-cols-12 gap-8 items-start">
          <!-- Left: Plan Summary -->
          <div class="lg:col-span-5 bg-[#1B2430] text-white rounded-sm p-7 sm:p-9 border-t-4 border-[#CFA041] shadow-lg space-y-6">
            <div class="space-y-2">
              <span class="inline-block px-2.5 py-0.5 rounded-sm bg-[#CFA041]/20 text-[#CFA041] text-[11px] font-bold uppercase tracking-widest">
                5 dias grátis para testar
              </span>
              <h1 class="text-2xl font-semibold">Comece agora no Kaza</h1>
              <p class="text-xs text-slate-300 leading-relaxed">
                Crie sua conta em 20 segundos. Seu primeiro vencimento no Asaas só acontece daqui a 5 dias.
              </p>
            </div>

            <!-- Plan Switcher -->
            <div class="grid grid-cols-3 gap-1.5 bg-white/5 p-1 rounded-sm">
              @for (p of plans; track p.key) {
                <button
                  type="button"
                  (click)="selectPlan(p.key)"
                  class="py-2 rounded-sm text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  [class]="selectedPlan() === p.key ? 'bg-[#CFA041] text-white' : 'text-slate-300 hover:text-white'"
                >
                  {{ p.shortName }}
                </button>
              }
            </div>

            @if (currentPlan(); as plan) {
              <div class="pt-2 border-t border-white/10 space-y-4">
                <div>
                  <div class="text-xs uppercase tracking-widest text-[#CFA041] font-bold">{{ plan.name }}</div>
                  <div class="flex items-baseline gap-1 mt-1">
                    <span class="text-3xl font-extrabold">{{ plan.price }}</span>
                    <span class="text-xs text-slate-400">/mês após os 5 dias grátis</span>
                  </div>
                </div>

                <ul class="space-y-2.5">
                  @for (feat of plan.features; track feat) {
                    <li class="flex items-start gap-2 text-xs text-slate-200">
                      <lucide-icon [img]="Check" class="w-4 h-4 text-[#CFA041] shrink-0 mt-0.5" />
                      <span>{{ feat }}</span>
                    </li>
                  }
                </ul>
              </div>
            }

            <div class="pt-4 border-t border-white/10 flex items-center gap-2 text-[11px] text-slate-400">
              <lucide-icon [img]="ShieldCheck" class="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Pagamento seguro processado pelo Asaas. Cancele quando quiser.</span>
            </div>
          </div>

          <!-- Right: 5-Field Registration Form -->
          <div class="lg:col-span-7 bg-white border border-slate-200 rounded-sm p-7 sm:p-10 shadow-xs space-y-6">
            <div>
              <h2 class="text-xl font-semibold text-[#1B2430]">Criar minha conta</h2>
              <p class="text-xs text-slate-500 mt-1">
                Preencha seus dados básicos abaixo — você já entra logado no painel para cadastrar seus imóveis.
              </p>
            </div>

            @if (errorMessage()) {
              <div class="rounded-sm bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700 font-medium">
                {{ errorMessage() }}
              </div>
            }

            <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Nome completo ou Imobiliária *</label>
                <input formControlName="name" placeholder="Ex: Carlos Mendes Imóveis" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>

              <div class="grid sm:grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">E-mail *</label>
                  <input type="email" formControlName="email" placeholder="seu@email.com.br" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">WhatsApp *</label>
                  <input formControlName="phone" (input)="onPhoneInput($event)" maxlength="15" placeholder="(18) 99999-9999" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
              </div>

              <div class="grid sm:grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">CPF ou CNPJ *</label>
                  <input formControlName="cpfCnpj" (input)="onCpfCnpjInput($event)" maxlength="18" placeholder="000.000.000-00" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Crie sua senha * (mín. 8)</label>
                  <input type="password" formControlName="password" placeholder="Mínimo 8 caracteres" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Forma de pagamento preferida</label>
                <app-select formControlName="billingType" [options]="billingOptions" />
              </div>

              <p class="text-[11px] text-slate-500">
                Ao criar sua conta, você concorda com nossos
                <a routerLink="/termos" target="_blank" class="underline text-[#1B2430]">Termos de Uso</a> e
                <a routerLink="/privacidade" target="_blank" class="underline text-[#1B2430]">Política de Privacidade</a>.
              </p>

              <button
                type="submit"
                [disabled]="saving() || form.invalid"
                class="w-full h-12 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
              >
                {{ saving() ? 'Criando sua conta...' : 'Criar conta e começar 5 dias grátis →' }}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class SignupComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly ui = inject(UiFeedbackService);

  readonly ArrowLeft = ArrowLeft;
  readonly Check = Check;
  readonly ShieldCheck = ShieldCheck;

  readonly selectedPlan = signal<BrokerPlan>('PRO');
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly billingOptions: SelectOption[] = [
    { value: 'UNDEFINED', label: 'Escolher depois (Pix, Boleto ou Cartão)' },
    { value: 'PIX', label: 'Pix' },
    { value: 'CREDIT_CARD', label: 'Cartão de Crédito' },
    { value: 'BOLETO', label: 'Boleto Bancário' },
  ];

  readonly plans: { key: BrokerPlan; shortName: string; name: string; price: string; features: string[] }[] = [
    {
      key: 'ESSENTIAL',
      shortName: 'Essencial',
      name: 'Plano Essencial',
      price: 'R$ 49',
      features: [
        'Até 300 imóveis ativos',
        'Portal público Kaza + BioLink (Linktree)',
        'Mapa interativo, Satélite e Simulador',
        'Agenda de visitas e Score de Qualidade',
      ],
    },
    {
      key: 'PRO',
      shortName: 'Profissional',
      name: 'Plano Profissional',
      price: 'R$ 99',
      features: [
        'Imóveis e fotos ilimitados',
        'Importação em massa (XML e CSV)',
        'Portal White-label + Domínio próprio',
        'Funil Kanban, Match Automático e Financeiro',
      ],
    },
    {
      key: 'ENTERPRISE',
      shortName: 'Imobiliária',
      name: 'Plano Imobiliária',
      price: 'R$ 299',
      features: [
        'Tudo do plano Profissional',
        'Gestão de equipe multi-corretor',
        'Atribuição de imóveis, leads e visitas',
        'Portal unificado + Comissões da equipe',
      ],
    },
  ];

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    cpfCnpj: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    billingType: ['UNDEFINED'],
  });

  ngOnInit(): void {
    const planParam = this.route.snapshot.queryParamMap.get('plan')?.toUpperCase();
    if (planParam === 'ESSENTIAL' || planParam === 'PRO' || planParam === 'ENTERPRISE') {
      this.selectedPlan.set(planParam);
    }
  }

  selectPlan(plan: BrokerPlan): void {
    this.selectedPlan.set(plan);
  }

  currentPlan() {
    return this.plans.find((p) => p.key === this.selectedPlan()) ?? this.plans[1];
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneBR(input.value);
    input.value = formatted;
    this.form.controls.phone.setValue(formatted, { emitEvent: false });
  }

  onCpfCnpjInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatCpfCnpj(input.value);
    input.value = formatted;
    this.form.controls.cpfCnpj.setValue(formatted, { emitEvent: false });
  }

  submit(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    this.auth
      .register({
        name: raw.name,
        email: raw.email,
        password: raw.password,
        phone: raw.phone,
        cpfCnpj: raw.cpfCnpj,
        plan: this.selectedPlan(),
        billingType: raw.billingType,
      })
      .subscribe({
        next: (res) => {
          this.saving.set(false);
          this.ui.success('Conta criada com sucesso! Seus 5 dias grátis já começaram.');
          const link = (res.broker as unknown as { paymentLink?: string | null })?.paymentLink;
          if (link) {
            window.open(link, '_blank', 'noopener');
          }
          this.router.navigate(['/dashboard']);
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          const problem = err.error as ProblemDetail | undefined;
          this.errorMessage.set(problem?.detail || 'Não foi possível criar sua conta. Verifique os dados.');
        },
      });
  }
}
