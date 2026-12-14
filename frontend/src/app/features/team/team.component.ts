import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { KeyRound, Lock, LucideAngularModule, Power, UserPlus } from 'lucide-angular';
import { ProblemDetail } from '../../core/models/auth.models';
import { AuthService } from '../../core/services/auth.service';
import { TeamMember, TeamService } from '../../core/services/team.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { formatPhoneBR } from '../../core/utils/phone-mask.util';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CurrencyPipe, LucideAngularModule],
  template: `
    <div class="space-y-6 animate-fade-up">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Equipe &amp; Imobiliária</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">Gerencie os corretores da sua imobiliária e acompanhe o desempenho de cada um</span>
          </div>
        </div>

        @if (canManageTeam()) {
          <button
            type="button"
            (click)="showForm.set(!showForm())"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <lucide-icon [img]="UserPlus" class="w-4 h-4" />
            {{ showForm() ? 'Fechar formulário' : 'Adicionar Corretor' }}
          </button>
        }
      </div>

      @if (!canManageTeam()) {
        <div class="bg-white border border-amber-200 rounded-sm p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-4 shadow-xs">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-amber-100 text-amber-800 text-xs font-semibold uppercase tracking-wider">
            <lucide-icon [img]="Lock" class="w-3.5 h-3.5" />
            Plano Imobiliária
          </div>
          <h2 class="text-xl font-semibold text-[#1B2430]">Gestão de Equipe Multi-Corretor</h2>
          <p class="text-sm text-slate-600 leading-relaxed">
            Cadastre os corretores da sua imobiliária, controle acessos individuais e acompanhe imóveis, leads, fechamentos e comissões de toda a equipe em um só lugar.
          </p>
          <button
            type="button"
            (click)="ui.openUpgradeModal('a Gestão de Equipe (Plano Imobiliária)')"
            class="px-6 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Melhorar plano →
          </button>
        </div>
      } @else {
        <!-- KPI Summary -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Corretores Ativos</div>
            <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ activeMembersCount() }} / {{ members().length }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Imóveis da Equipe</div>
            <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ totalProperties() }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Leads da Equipe</div>
            <div class="text-2xl font-bold text-[#CFA041] mt-1">{{ totalLeads() }}</div>
          </div>
          <div class="bg-white border border-slate-200 rounded-sm p-5 shadow-xs">
            <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Comissões Recebidas</div>
            <div class="text-2xl font-bold text-emerald-700 mt-1">{{ totalCommissions() | currency:'BRL':'symbol':'1.0-0' }}</div>
          </div>
        </div>

        <!-- Create Team Member Form -->
        @if (showForm()) {
          <form [formGroup]="form" (ngSubmit)="createMember()" class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 shadow-xs space-y-4">
            <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Novo Corretor da Equipe</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Nome completo *</label>
                <input formControlName="name" placeholder="Ex: João Pedro" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">E-mail de acesso *</label>
                <input type="email" formControlName="email" placeholder="corretor@imobiliaria.com.br" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Senha temporária * (mín. 8)</label>
                <input type="text" formControlName="password" placeholder="Ex: equipe123" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">WhatsApp / Telefone</label>
                <input formControlName="phone" (input)="onPhoneInput($event)" maxlength="15" placeholder="(18) 99999-9999" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">CRECI</label>
                <input formControlName="creci" placeholder="Ex: 123456-F" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Comissão Padrão (%)</label>
                <input type="number" step="0.1" formControlName="defaultCommissionRate" placeholder="Ex: 3" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
            </div>
            <div class="flex justify-end gap-2">
              <button type="button" (click)="showForm.set(false)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">
                Cancelar
              </button>
              <button type="submit" [disabled]="saving() || form.invalid" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer">
                {{ saving() ? 'Cadastrando...' : 'Criar acesso' }}
              </button>
            </div>
          </form>
        }

        <!-- Team Table -->
        <div class="bg-white border border-slate-200 rounded-sm shadow-xs overflow-x-auto">
          @if (loading()) {
            <div class="p-6 space-y-3">
              @for (n of [1, 2, 3]; track n) {
                <div class="h-12 bg-slate-100 rounded-sm animate-pulse"></div>
              }
            </div>
          } @else if (members().length === 0) {
            <div class="p-10 text-center text-sm text-slate-500">
              Nenhum corretor cadastrado na equipe ainda. Clique em <strong>Adicionar Corretor</strong> para criar o primeiro acesso.
            </div>
          } @else {
            <table class="w-full text-sm text-left">
              <thead class="bg-[#F6F7F9] border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th class="px-4 py-3">Corretor</th>
                  <th class="px-4 py-3">Contato / CRECI</th>
                  <th class="px-4 py-3 text-center">Imóveis</th>
                  <th class="px-4 py-3 text-center">Leads</th>
                  <th class="px-4 py-3 text-center">Fechamentos</th>
                  <th class="px-4 py-3 text-right">Comissões</th>
                  <th class="px-4 py-3">Status</th>
                  <th class="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (m of members(); track m.id) {
                  <tr class="hover:bg-slate-50/70">
                    <td class="px-4 py-3">
                      <div class="font-semibold text-[#1B2430]">{{ m.name }}</div>
                      <div class="text-xs text-slate-500">{{ m.email }}</div>
                    </td>
                    <td class="px-4 py-3 text-xs text-slate-600">
                      <div>{{ m.phone || '-' }}</div>
                      @if (m.creci) { <div class="text-slate-400">CRECI {{ m.creci }}</div> }
                    </td>
                    <td class="px-4 py-3 text-center font-semibold text-[#1B2430]">{{ m.propertiesCount }}</td>
                    <td class="px-4 py-3 text-center font-semibold text-[#1B2430]">{{ m.leadsCount }}</td>
                    <td class="px-4 py-3 text-center font-semibold text-[#1B2430]">{{ m.dealsCount }}</td>
                    <td class="px-4 py-3 text-right font-semibold text-emerald-700">
                      {{ m.totalCommission | currency:'BRL':'symbol':'1.0-0' }}
                    </td>
                    <td class="px-4 py-3">
                      <span
                        class="px-2 py-0.5 rounded-sm text-xs font-semibold"
                        [class]="m.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'"
                      >
                        {{ m.active ? 'Ativo' : 'Inativo' }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-right">
                      <div class="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          (click)="toggleStatus(m)"
                          [title]="m.active ? 'Desativar acesso' : 'Reativar acesso'"
                          class="inline-flex items-center gap-1 px-2.5 h-8 rounded-sm border border-slate-300 hover:border-[#1B2430] text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <lucide-icon [img]="Power" class="w-3.5 h-3.5" />
                          {{ m.active ? 'Desativar' : 'Ativar' }}
                        </button>
                        <button
                          type="button"
                          (click)="openResetModal(m)"
                          title="Redefinir senha"
                          class="inline-flex items-center gap-1 px-2.5 h-8 rounded-sm border border-amber-300 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-800 cursor-pointer"
                        >
                          <lucide-icon [img]="KeyRound" class="w-3.5 h-3.5" />
                          Senha
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      }
    </div>

    <!-- Reset Password Modal -->
    @if (resetTarget(); as target) {
      <div class="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4" (click)="resetTarget.set(null)">
        <div class="bg-white rounded-sm shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4" (click)="$event.stopPropagation()">
          <h3 class="text-base font-semibold text-[#1B2430]">Redefinir senha de {{ target.name }}</h3>
          <p class="text-xs text-slate-500">Defina uma senha temporária (mínimo 8 caracteres). O corretor será solicitado a trocar no próximo login.</p>
          <input
            type="text"
            [(ngModel)]="tempPassword"
            placeholder="Nova senha temporária"
            class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
          />
          <div class="flex justify-end gap-2">
            <button type="button" (click)="resetTarget.set(null)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">
              Cancelar
            </button>
            <button
              type="button"
              [disabled]="tempPassword.length < 8"
              (click)="confirmResetPassword()"
              class="px-4 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer"
            >
              Redefinir
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class TeamComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly teamService = inject(TeamService);
  readonly auth = inject(AuthService);
  readonly ui = inject(UiFeedbackService);

  readonly Lock = Lock;
  readonly UserPlus = UserPlus;
  readonly KeyRound = KeyRound;
  readonly Power = Power;

  readonly members = signal<TeamMember[]>([]);
  readonly loading = signal(true);
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly resetTarget = signal<TeamMember | null>(null);
  tempPassword = '';

  readonly form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    phone: [''],
    creci: [''],
    defaultCommissionRate: [3 as number | null],
  });

  readonly activeMembersCount = computed(() => this.members().filter((m) => m.active).length);
  readonly totalProperties = computed(() => this.members().reduce((acc, m) => acc + m.propertiesCount, 0));
  readonly totalLeads = computed(() => this.members().reduce((acc, m) => acc + m.leadsCount, 0));
  readonly totalCommissions = computed(() => this.members().reduce((acc, m) => acc + m.totalCommission, 0));

  canManageTeam(): boolean {
    const b = this.auth.broker();
    if (!b || b.agencyId) return false;
    return b.plan === 'ENTERPRISE' || b.role === 'ADMIN';
  }

  ngOnInit(): void {
    if (this.canManageTeam()) {
      this.loadMembers();
    }
  }

  loadMembers(): void {
    this.teamService.list().subscribe({
      next: (list) => {
        this.members.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneBR(input.value);
    input.value = formatted;
    this.form.controls.phone.setValue(formatted, { emitEvent: false });
  }

  createMember(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    this.teamService
      .create({
        name: raw.name!,
        email: raw.email!,
        password: raw.password!,
        phone: raw.phone || null,
        creci: raw.creci || null,
        defaultCommissionRate: raw.defaultCommissionRate ?? 3,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.showForm.set(false);
          this.form.reset();
          this.ui.success('Corretor adicionado à equipe!');
          this.loadMembers();
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          const problem = err.error as ProblemDetail | undefined;
          this.ui.error(problem?.detail || 'Não foi possível cadastrar o corretor.');
        },
      });
  }

  async toggleStatus(member: TeamMember): Promise<void> {
    const next = !member.active;
    const ok = await this.ui.confirm({
      title: next ? 'Reativar corretor' : 'Desativar corretor',
      message: next
        ? `Deseja reativar o acesso de "${member.name}"?`
        : `Deseja bloquear o acesso de "${member.name}" à imobiliária?`,
      confirmLabel: next ? 'Reativar' : 'Desativar',
      danger: !next,
    });
    if (!ok) return;

    this.teamService.updateStatus(member.id, next).subscribe({
      next: () => {
        this.ui.success(next ? 'Acesso reativado.' : 'Acesso desativado.');
        this.loadMembers();
      },
      error: () => this.ui.error('Não foi possível alterar o status.'),
    });
  }

  openResetModal(member: TeamMember): void {
    this.tempPassword = '';
    this.resetTarget.set(member);
  }

  confirmResetPassword(): void {
    const target = this.resetTarget();
    if (!target || this.tempPassword.length < 8) return;
    this.teamService.resetPassword(target.id, this.tempPassword).subscribe({
      next: () => {
        this.resetTarget.set(null);
        this.ui.success(`Senha de ${target.name} redefinida!`);
      },
      error: () => this.ui.error('Não foi possível redefinir a senha.'),
    });
  }
}
