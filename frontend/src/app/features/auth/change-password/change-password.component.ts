import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ZardButtonComponent } from '@/shared/components/button';
import { ZardCardImports } from '@/shared/components/card';
import { ZardInputComponent } from '@/shared/components/input';
import { ProblemDetail } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [ReactiveFormsModule, ZardButtonComponent, ZardInputComponent, ...ZardCardImports],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <z-card class="w-full max-w-md">
        <z-card-header class="space-y-1">
          <z-card-title class="text-2xl">Alterar senha</z-card-title>
          <z-card-description>
            @if (auth.mustChangePassword()) {
              Por segurança, defina uma nova senha antes de continuar usando o CorretorPro.
            } @else {
              Informe sua senha atual e escolha uma nova senha.
            }
          </z-card-description>
        </z-card-header>

        <z-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
            @if (errorMessage()) {
              <div class="rounded-md bg-destructive/10 border border-destructive/30 px-3 py-2 text-sm text-destructive">
                {{ errorMessage() }}
              </div>
            }

            <div class="space-y-1.5">
              <label for="currentPassword" class="text-sm font-medium">Senha atual</label>
              <input
                z-input
                id="currentPassword"
                type="password"
                formControlName="currentPassword"
                placeholder="••••••••"
                autocomplete="current-password"
                class="w-full"
              />
            </div>

            <div class="space-y-1.5">
              <label for="newPassword" class="text-sm font-medium">Nova senha (mínimo 8 caracteres)</label>
              <input
                z-input
                id="newPassword"
                type="password"
                formControlName="newPassword"
                placeholder="••••••••"
                autocomplete="new-password"
                class="w-full"
              />
            </div>

            <div class="space-y-1.5">
              <label for="confirmPassword" class="text-sm font-medium">Confirmar nova senha</label>
              <input
                z-input
                id="confirmPassword"
                type="password"
                formControlName="confirmPassword"
                placeholder="••••••••"
                autocomplete="new-password"
                class="w-full"
              />
            </div>

            <div class="flex flex-col gap-2 pt-1">
              <button
                z-button
                type="submit"
                class="w-full"
                [disabled]="loading() || form.invalid"
              >
                {{ loading() ? 'Salvando...' : 'Salvar nova senha' }}
              </button>

              <button
                z-button
                zType="outline"
                type="button"
                class="w-full"
                (click)="auth.logout()"
              >
                Sair
              </button>
            </div>
          </form>
        </z-card-content>
      </z-card>
    </div>
  `,
})
export class ChangePasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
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
