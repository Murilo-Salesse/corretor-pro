import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, LucideAngularModule } from 'lucide-angular';
import { ProblemDetail } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';
import { BrandLogoComponent } from '../../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, BrandLogoComponent, LucideAngularModule],
  template: `
    <div class="min-h-screen flex bg-white text-slate-800">
      <!-- Left Side: Architectural Photo -->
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
            Crie uma nova senha para voltar ao seu painel.
          </h2>
          <p class="text-sm text-white/75 leading-relaxed">
            Use pelo menos 8 caracteres combinando letras e números para manter sua conta protegida.
          </p>
        </div>
      </aside>

      <!-- Right Side: Reset Password Form -->
      <main class="flex-1 flex flex-col justify-between px-6 sm:px-12 lg:px-20 py-8 bg-white">
        <div class="flex items-center justify-between">
          <a routerLink="/login" class="lg:hidden hover:opacity-90 transition-opacity">
            <app-brand-logo theme="light" size="sm" />
          </a>
          <a
            routerLink="/entrar"
            class="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-[#1B2230] transition-colors"
          >
            <lucide-icon [img]="ArrowLeftIcon" [size]="15"></lucide-icon>
            <span>Ir para o login</span>
          </a>
        </div>

        <div class="w-full max-w-md mx-auto my-auto py-12">
          @if (!token()) {
            <div class="rounded-xl bg-red-50 border border-red-200 p-6 space-y-3">
              <h1 class="text-lg font-bold text-red-800">Link inválido</h1>
              <p class="text-sm text-red-700">
                Este link de redefinição está incompleto ou expirado. Solicite um novo na tela de login.
              </p>
              <a
                routerLink="/entrar"
                class="inline-block px-5 py-2.5 rounded-lg bg-[#1B2230] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Voltar para o login
              </a>
            </div>
          } @else if (done()) {
            <div class="rounded-xl bg-emerald-50 border border-emerald-200 p-6 space-y-4">
              <div class="flex items-center gap-2.5 text-emerald-700 font-bold text-lg">
                <lucide-icon [img]="CheckCircle2Icon" [size]="22"></lucide-icon>
                <span>Senha alterada com sucesso!</span>
              </div>
              <p class="text-sm text-emerald-800 leading-relaxed">
                Sua nova senha já está ativa. Você já pode acessar o painel do Kaza normalmente.
              </p>
              <a
                routerLink="/entrar"
                class="inline-flex items-center justify-center w-full h-11 rounded-lg bg-[#C9A24B] hover:bg-[#b58e3b] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Entrar no painel
              </a>
            </div>
          } @else {
            <div class="mb-8">
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7420]">
                Segurança da conta
              </p>
              <h1 class="text-3xl font-bold text-[#1B2230] tracking-tight mt-2">
                Definir nova senha
              </h1>
              <p class="text-sm sm:text-base text-slate-500 mt-2">
                Escolha uma senha forte com no mínimo 8 caracteres.
              </p>
            </div>

            <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
              @if (errorMessage()) {
                <div class="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {{ errorMessage() }}
                </div>
              }

              <div class="space-y-2">
                <label for="new-password" class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Nova senha
                </label>
                <div
                  class="flex items-center h-12 rounded-lg border border-slate-300 bg-white px-3.5 gap-3 focus-within:border-[#C9A24B] focus-within:ring-2 focus-within:ring-[#C9A24B]/20 transition-all"
                >
                  <lucide-icon [img]="LockIcon" [size]="18" class="text-slate-400 shrink-0"></lucide-icon>
                  <input
                    id="new-password"
                    [type]="showPassword() ? 'text' : 'password'"
                    formControlName="newPassword"
                    placeholder="Mínimo 8 caracteres"
                    autocomplete="new-password"
                    class="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none border-0 p-0"
                  />
                  <button
                    type="button"
                    (click)="showPassword.set(!showPassword())"
                    class="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer shrink-0 p-1"
                  >
                    <lucide-icon [img]="showPassword() ? EyeOffIcon : EyeIcon" [size]="18"></lucide-icon>
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <label for="confirm-password" class="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Confirmar nova senha
                </label>
                <div
                  class="flex items-center h-12 rounded-lg border border-slate-300 bg-white px-3.5 gap-3 focus-within:border-[#C9A24B] focus-within:ring-2 focus-within:ring-[#C9A24B]/20 transition-all"
                >
                  <lucide-icon [img]="LockIcon" [size]="18" class="text-slate-400 shrink-0"></lucide-icon>
                  <input
                    id="confirm-password"
                    [type]="showPassword() ? 'text' : 'password'"
                    formControlName="confirmPassword"
                    placeholder="Repita a nova senha"
                    autocomplete="new-password"
                    class="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none border-0 p-0"
                  />
                </div>
              </div>

              <button
                type="submit"
                [disabled]="loading() || form.invalid"
                class="w-full h-12 rounded-lg bg-[#C9A24B] hover:bg-[#b58e3b] active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer mt-2 shadow-xs"
              >
                {{ loading() ? 'Salvando nova senha...' : 'Salvar nova senha' }}
              </button>
            </form>
          }
        </div>

        <div class="text-xs text-slate-400 text-center lg:text-left">
          © {{ currentYear }} Kaza — Plataforma Imobiliária
        </div>
      </main>
    </div>
  `,
})
export class ResetPasswordComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);

  readonly ArrowLeftIcon = ArrowLeft;
  readonly LockIcon = Lock;
  readonly EyeIcon = Eye;
  readonly EyeOffIcon = EyeOff;
  readonly CheckCircle2Icon = CheckCircle2;

  readonly currentYear = new Date().getFullYear();
  readonly token = signal<string | null>(null);
  readonly loading = signal(false);
  readonly done = signal(false);
  readonly showPassword = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]],
  });

  ngOnInit(): void {
    const t = this.route.snapshot.queryParamMap.get('token')?.trim() || null;
    this.token.set(t);
  }

  onSubmit(): void {
    const currentToken = this.token();
    if (!currentToken || this.form.invalid || this.loading()) return;

    const { newPassword, confirmPassword } = this.form.getRawValue();
    if (newPassword !== confirmPassword) {
      this.errorMessage.set('As senhas não conferem. Verifique e tente novamente.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth.resetPassword(currentToken, newPassword).subscribe({
      next: () => {
        this.loading.set(false);
        this.done.set(true);
      },
      error: (err: HttpErrorResponse) => {
        const problem = err.error as ProblemDetail | undefined;
        this.errorMessage.set(problem?.detail || 'Link inválido ou expirado. Solicite um novo.');
        this.loading.set(false);
      },
    });
  }
}
