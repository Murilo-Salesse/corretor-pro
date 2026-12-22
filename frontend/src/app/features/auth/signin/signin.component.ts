import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, LucideAngularModule, Mail } from 'lucide-angular';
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

      <!-- Right Side: Spacious Login / Recovery Form -->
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
          @if (!forgotMode()) {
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
                <div class="flex items-center justify-between">
                  <label for="signin-password" class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Senha
                  </label>
                  <button
                    type="button"
                    (click)="openForgotMode()"
                    class="text-xs font-semibold text-[#9A7420] hover:text-[#1B2230] transition-colors cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                </div>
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
          } @else {
            <!-- Forgot Password View -->
            <div class="mb-8">
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7420]">
                Recuperar acesso
              </p>
              <h1 class="text-3xl font-bold text-[#1B2230] tracking-tight mt-2">
                Esqueci minha senha
              </h1>
              <p class="text-sm sm:text-base text-slate-500 mt-2">
                Informe o e-mail da sua conta. Enviaremos um link seguro para você criar uma nova senha.
              </p>
            </div>

            @if (forgotSent()) {
              <div class="rounded-xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
                <div class="flex items-center gap-2.5 text-emerald-700 font-semibold text-sm">
                  <lucide-icon [img]="CheckCircle2Icon" [size]="20"></lucide-icon>
                  <span>Instruções enviadas!</span>
                </div>
                <p class="text-sm text-emerald-800 leading-relaxed">
                  Se este e-mail estiver cadastrado no Kaza, você receberá em instantes um link válido por <strong>30 minutos</strong> para redefinir sua senha. Verifique também a caixa de spam.
                </p>
                <button
                  type="button"
                  (click)="closeForgotMode()"
                  class="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B2230] hover:text-[#9A7420] cursor-pointer"
                >
                  <lucide-icon [img]="ArrowLeftIcon" [size]="14"></lucide-icon>
                  <span>Voltar para o login</span>
                </button>
              </div>
            } @else {
              <form [formGroup]="forgotForm" (ngSubmit)="onForgotSubmit()" class="space-y-5">
                @if (forgotError()) {
                  <div class="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                    {{ forgotError() }}
                  </div>
                }

                <div class="space-y-2">
                  <label for="forgot-email" class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    E-mail cadastrado
                  </label>
                  <div
                    class="flex items-center h-12 rounded-lg border border-slate-300 bg-white px-3.5 gap-3 focus-within:border-[#C9A24B] focus-within:ring-2 focus-within:ring-[#C9A24B]/20 transition-all"
                  >
                    <lucide-icon [img]="MailIcon" [size]="18" class="text-slate-400 shrink-0"></lucide-icon>
                    <input
                      id="forgot-email"
                      type="email"
                      formControlName="email"
                      placeholder="seu@email.com.br"
                      autocomplete="email"
                      class="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none border-0 p-0"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  [disabled]="forgotLoading() || forgotForm.invalid"
                  class="w-full h-12 rounded-lg bg-[#C9A24B] hover:bg-[#b58e3b] active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-xs"
                >
                  {{ forgotLoading() ? 'Enviando link...' : 'Enviar link de recuperação' }}
                </button>

                <button
                  type="button"
                  (click)="closeForgotMode()"
                  class="w-full py-2 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-[#1B2230] transition-colors cursor-pointer"
                >
                  ← Voltar para o login
                </button>
              </form>
            }
          }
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
  readonly CheckCircle2Icon = CheckCircle2;

  readonly currentYear = new Date().getFullYear();
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showPassword = signal(false);

  readonly forgotMode = signal(false);
  readonly forgotLoading = signal(false);
  readonly forgotSent = signal(false);
  readonly forgotError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  readonly forgotForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  openForgotMode(): void {
    const typedEmail = this.form.controls.email.value;
    if (typedEmail) {
      this.forgotForm.controls.email.setValue(typedEmail);
    }
    this.forgotSent.set(false);
    this.forgotError.set(null);
    this.forgotMode.set(true);
  }

  closeForgotMode(): void {
    this.forgotMode.set(false);
    this.forgotSent.set(false);
    this.forgotError.set(null);
  }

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

  onForgotSubmit(): void {
    if (this.forgotForm.invalid || this.forgotLoading()) return;

    this.forgotLoading.set(true);
    this.forgotError.set(null);

    this.auth.forgotPassword(this.forgotForm.getRawValue().email).subscribe({
      next: () => {
        this.forgotLoading.set(false);
        this.forgotSent.set(true);
      },
      error: (err: HttpErrorResponse) => {
        const problem = err.error as ProblemDetail | undefined;
        this.forgotError.set(problem?.detail || 'Não foi possível enviar o link agora. Tente novamente.');
        this.forgotLoading.set(false);
      },
    });
  }
}
