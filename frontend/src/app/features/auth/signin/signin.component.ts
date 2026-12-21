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
    <div class="min-h-screen flex bg-white text-slate-800">
      <!-- Left Side: Architectural Real Estate Photo -->
      <aside
        class="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-cover bg-center bg-[#1B2230] text-white"
        style="background-image: url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85');"
      >
        <div class="absolute inset-0 bg-gradient-to-t from-[#1B2230]/90 via-[#1B2230]/40 to-[#1B2230]/55"></div>

        <div class="relative z-10">
          <a routerLink="/login" class="inline-block hover:opacity-90 transition-opacity">
            <app-brand-logo theme="dark" size="md" [showSubtitle]="true" />
          </a>
        </div>

        <div class="relative z-10 max-w-md space-y-3">
          <div class="w-10 h-[2px] bg-[#C9A24B]"></div>
          <h2 class="text-3xl font-semibold leading-snug tracking-tight">
            Sua carteira, seus clientes e seu portal em um só lugar.
          </h2>
          <p class="text-sm text-white/75 leading-relaxed">
            Gerencie imóveis, acompanhe visitas, feche negócios e acompanhe suas comissões com agilidade.
          </p>
        </div>
      </aside>

      <!-- Right Side: Spacious Login Form -->
      <main class="flex-1 flex flex-col justify-between px-6 sm:px-12 lg:px-20 py-8 bg-white">
        <!-- Top Bar -->
        <div class="flex items-center justify-between">
          <a routerLink="/login" class="lg:hidden hover:opacity-90 transition-opacity">
            <app-brand-logo theme="light" size="sm" />
          </a>
          <a
            routerLink="/login"
            class="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-[#1B2230] transition-colors"
          >
            <lucide-icon [img]="ArrowLeftIcon" [size]="15"></lucide-icon>
            <span>Voltar para o site</span>
          </a>
        </div>

        <!-- Centered Form Container -->
        <div class="w-full max-w-md mx-auto my-auto py-12">
          <div class="mb-9">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7420]">
              Área do Corretor
            </p>
            <h1 class="text-3xl sm:text-4xl font-bold text-[#1B2230] tracking-tight mt-2">
              Acesse seu painel
            </h1>
            <p class="text-sm sm:text-base text-slate-500 mt-2">
              Entre com seu e-mail e senha cadastrados no Kaza.
            </p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
            @if (errorMessage()) {
              <div class="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {{ errorMessage() }}
              </div>
            }

            <div class="space-y-2">
              <label for="signin-email" class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                E-mail
              </label>
              <div
                class="flex items-center h-12 rounded-lg border border-slate-300 bg-white px-3.5 gap-3 focus-within:border-[#C9A24B] focus-within:ring-2 focus-within:ring-[#C9A24B]/20 transition-all"
              >
                <lucide-icon [img]="MailIcon" [size]="18" class="text-slate-400 shrink-0"></lucide-icon>
                <input
                  id="signin-email"
                  type="email"
                  formControlName="email"
                  placeholder="seu@email.com.br"
                  autocomplete="email"
                  class="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none border-0 p-0"
                />
              </div>
            </div>

            <div class="space-y-2">
              <label for="signin-password" class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Senha
              </label>
              <div
                class="flex items-center h-12 rounded-lg border border-slate-300 bg-white px-3.5 gap-3 focus-within:border-[#C9A24B] focus-within:ring-2 focus-within:ring-[#C9A24B]/20 transition-all"
              >
                <lucide-icon [img]="LockIcon" [size]="18" class="text-slate-400 shrink-0"></lucide-icon>
                <input
                  id="signin-password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="Digite sua senha"
                  autocomplete="current-password"
                  class="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none border-0 p-0"
                />
                <button
                  type="button"
                  (click)="showPassword.set(!showPassword())"
                  class="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer shrink-0 p-1"
                  aria-label="Mostrar ou ocultar senha"
                >
                  <lucide-icon [img]="showPassword() ? EyeOffIcon : EyeIcon" [size]="18"></lucide-icon>
                </button>
              </div>
            </div>

            <button
              type="submit"
              [disabled]="loading() || form.invalid"
              class="w-full h-12 rounded-lg bg-[#C9A24B] hover:bg-[#b58e3b] active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer mt-3 shadow-xs"
            >
              {{ loading() ? 'Entrando...' : 'Entrar no painel' }}
            </button>
          </form>
        </div>

        <!-- Subtle Footer -->
        <div class="text-xs text-slate-400 text-center lg:text-left">
          © {{ currentYear }} Kaza — Plataforma Imobiliária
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

  readonly currentYear = new Date().getFullYear();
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
