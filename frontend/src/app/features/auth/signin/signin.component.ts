import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ArrowLeft, Eye, EyeOff, Lock, LucideAngularModule, Mail } from 'lucide-angular';
import { ProblemDetail } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';
import { BrandLogoComponent } from '../../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, BrandLogoComponent, LucideAngularModule],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <!-- Top Bar -->
      <header class="bg-[#1B2230] text-white border-b border-white/10">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a routerLink="/login" class="hover:opacity-90 transition-opacity">
            <app-brand-logo theme="dark" size="sm" />
          </a>
          <a
            routerLink="/login"
            class="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white transition-colors"
          >
            <lucide-icon [img]="ArrowLeftIcon" [size]="14"></lucide-icon>
            <span>Voltar para o site</span>
          </a>
        </div>
      </header>

      <!-- Centered Login Card -->
      <main class="flex-1 flex items-center justify-center px-4 py-12">
        <div class="w-full max-w-md space-y-6">
          <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-7 sm:p-9 border-t-4 border-t-[#C9A24B]">
            <div class="mb-7">
              <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7420]">
                Área do Corretor
              </p>
              <h1 class="text-2xl font-bold text-[#1B2230] mt-1">
                Acesse seu painel
              </h1>
              <p class="text-sm text-slate-500 mt-1">
                Entre com seu e-mail e senha cadastrados no Kaza.
              </p>
            </div>

            <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
              @if (errorMessage()) {
                <div class="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
                  {{ errorMessage() }}
                </div>
              }

              <div class="space-y-1.5">
                <label for="signin-email" class="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  E-mail
                </label>
                <div class="relative">
                  <lucide-icon
                    [img]="MailIcon"
                    [size]="16"
                    class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  ></lucide-icon>
                  <input
                    id="signin-email"
                    type="email"
                    formControlName="email"
                    placeholder="seu@email.com.br"
                    autocomplete="email"
                    class="w-full h-11 pl-10 pr-3.5 rounded-lg border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-[#C9A24B] focus:ring-2 focus:ring-[#C9A24B]/15 transition-all"
                  />
                </div>
              </div>

              <div class="space-y-1.5">
                <label for="signin-password" class="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Senha
                </label>
                <div class="relative">
                  <lucide-icon
                    [img]="LockIcon"
                    [size]="16"
                    class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  ></lucide-icon>
                  <input
                    id="signin-password"
                    [type]="showPassword() ? 'text' : 'password'"
                    formControlName="password"
                    placeholder="••••••••"
                    autocomplete="current-password"
                    class="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-[#C9A24B] focus:ring-2 focus:ring-[#C9A24B]/15 transition-all"
                  />
                  <button
                    type="button"
                    (click)="showPassword.set(!showPassword())"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    aria-label="Mostrar ou ocultar senha"
                  >
                    <lucide-icon [img]="showPassword() ? EyeOffIcon : EyeIcon" [size]="16"></lucide-icon>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                [disabled]="loading() || form.invalid"
                class="w-full h-11 rounded-lg bg-[#C9A24B] hover:bg-[#b58e3b] active:scale-[0.99] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer mt-2"
              >
                {{ loading() ? 'Entrando...' : 'Entrar no painel' }}
              </button>
            </form>

            <div class="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-500">
              Ainda não tem conta?
              <a
                routerLink="/signup"
                class="font-semibold text-[#1B2230] hover:text-[#9A7420] underline underline-offset-4 transition-colors"
              >
                Teste 5 dias grátis
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class SigninComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly ArrowLeftIcon = ArrowLeft;
  readonly MailIcon = Mail;
  readonly LockIcon = Lock;
  readonly EyeIcon = Eye;
  readonly EyeOffIcon = EyeOff;

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onSubmit(): void {
    if (this.form.invalid || this.loading()) return;

    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        if (res.broker.mustChangePassword) {
          this.router.navigateByUrl('/change-password');
        } else if (res.broker.role === 'ADMIN') {
          this.router.navigateByUrl('/admin/brokers');
        } else {
          this.router.navigateByUrl('/dashboard');
        }
      },
      error: (err: HttpErrorResponse) => {
        const problem = err.error as ProblemDetail | undefined;
        this.errorMessage.set(problem?.detail || 'E-mail ou senha inválidos. Verifique e tente novamente.');
        this.loading.set(false);
      },
    });
  }
}
