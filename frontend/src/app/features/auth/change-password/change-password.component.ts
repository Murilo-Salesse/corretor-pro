import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ZardInputComponent } from '@/shared/components/input';
import { ProblemDetail } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [ReactiveFormsModule, ZardInputComponent],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-[#F6F7F9] p-4">
      <div class="w-full max-w-md bg-white rounded-sm shadow-xl p-6 sm:p-8 border-t-4 border-[#CFA041] animate-fade-up">
        <div class="flex items-center gap-2 mb-5">
          <svg class="w-6 h-6 text-[#CFA041]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
          </svg>
          <span class="text-sm font-extrabold tracking-wide text-[#1B2430]">
            CORRETOR<span class="text-[#CFA041]">PRO</span>
          </span>
        </div>

        <h1 class="text-2xl font-semibold text-[#1B2430]">Alterar senha</h1>
        <p class="text-sm text-slate-500 mt-1 mb-6">
          @if (auth.mustChangePassword()) {
            Por segurança, defina uma nova senha antes de continuar.
          } @else {
            Informe sua senha atual e escolha uma nova senha.
          }
        </p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
          @if (errorMessage()) {
            <div class="rounded-sm bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {{ errorMessage() }}
            </div>
          }

          <div class="space-y-1.5">
            <label for="currentPassword" class="text-xs font-semibold uppercase tracking-wider text-slate-600">Senha atual</label>
            <input z-input id="currentPassword" type="password" formControlName="currentPassword" placeholder="••••••••" class="w-full rounded-sm border-slate-300" />
          </div>

          <div class="space-y-1.5">
            <label for="newPassword" class="text-xs font-semibold uppercase tracking-wider text-slate-600">Nova senha (mín. 8 caracteres)</label>
            <input z-input id="newPassword" type="password" formControlName="newPassword" placeholder="••••••••" class="w-full rounded-sm border-slate-300" />
          </div>

          <div class="space-y-1.5">
            <label for="confirmPassword" class="text-xs font-semibold uppercase tracking-wider text-slate-600">Confirmar nova senha</label>
            <input z-input id="confirmPassword" type="password" formControlName="confirmPassword" placeholder="••••••••" class="w-full rounded-sm border-slate-300" />
          </div>

          <div class="flex flex-col gap-2 pt-2">
            <button
              type="submit"
              class="w-full py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-sm font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              [disabled]="loading() || form.invalid"
            >
              {{ loading() ? 'Salvando...' : 'Salvar nova senha' }}
            </button>

            <button
              type="button"
              (click)="auth.logout()"
              class="w-full py-2 rounded-sm border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Sair
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ChangePasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly ui = inject(UiFeedbackService);
  readonly auth = inject(AuthService);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    confirmPassword: ['', [Validators.required]],
  });

  onSubmit(): void {
    if (this.form.invalid || this.loading()) return;

    const { currentPassword, newPassword, confirmPassword } = this.form.getRawValue();
    if (newPassword !== confirmPassword) {
      this.errorMessage.set('A confirmação da nova senha não confere.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth.changePassword({ currentPassword, newPassword }).subscribe({
      next: () => {
        this.loading.set(false);
        this.ui.success('Senha alterada com sucesso!');
        this.router.navigate(['/properties']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const problem = err.error as ProblemDetail | undefined;
        this.errorMessage.set(problem?.detail || 'Não foi possível alterar a senha.');
      },
    });
  }
}
