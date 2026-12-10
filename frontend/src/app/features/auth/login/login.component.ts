import { HttpErrorResponse } from '@angular/common/http';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ZardInputComponent } from '@/shared/components/input';
import { ProblemDetail } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, ZardInputComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-white text-slate-800">
      <!-- Fixed Header (transparent over hero, solid charcoal on scroll) -->
      <header
        class="fixed top-0 inset-x-0 z-50 transition-all duration-300"
        [class]="scrolled()
          ? 'bg-[#1B2430] shadow-md'
          : 'bg-gradient-to-b from-black/70 to-transparent'"
      >
        <!-- Top Contact Strip -->
        <div
          class="hidden md:block border-b border-white/10 overflow-hidden transition-all duration-300"
          [class]="scrolled() ? 'max-h-0 opacity-0 border-b-0' : 'max-h-10 opacity-100'"
        >
          <div class="max-w-7xl mx-auto px-6 h-9 flex items-center justify-end gap-6 text-xs text-white/85">
            <span class="flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 text-[#CFA041]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              (18) 99999-0000
            </span>
            <span class="flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 text-[#CFA041]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
              </svg>
              contato&#64;corretorpro.com.br
            </span>
            <span class="flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 text-[#CFA041]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
              </svg>
              Plataforma para Corretores
            </span>
          </div>
        </div>

        <!-- Main Nav -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <!-- Brand -->
          <a href="#inicio" class="flex items-center gap-2.5 bg-white px-3.5 py-1.5 rounded-sm shadow-sm hover:shadow transition-shadow">
            <svg class="w-6 h-6 text-[#CFA041]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
            </svg>
            <div class="leading-none">
              <span class="block text-sm font-extrabold tracking-wide text-[#1B2430]">CORRETOR</span>
              <span class="block text-[10px] font-bold tracking-[0.2em] text-[#CFA041]">PRO IMÓVEIS</span>
            </div>
          </a>

          <!-- Center Menu -->
          <nav class="hidden md:flex items-center gap-1 text-sm font-medium text-white">
            <a href="#inicio" class="px-3.5 py-2 rounded-sm bg-[#CFA041] text-white">Home</a>
            <a href="#recursos" class="px-3.5 py-2 rounded-sm hover:bg-white/10 transition-colors">Recursos</a>
            <a href="#destaques" class="px-3.5 py-2 rounded-sm hover:bg-white/10 transition-colors">Para Corretores</a>
            <a href="#contato" class="px-3.5 py-2 rounded-sm hover:bg-white/10 transition-colors">Contato</a>
          </nav>

          <!-- Right Area -->
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="focusLogin()"
              class="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              <span>Área do Corretor</span>
            </button>
          </div>
        </div>
      </header>

      <!-- Hero Section with Architectural Parallax + Subtle Ken Burns -->
      <section id="inicio" class="relative min-h-[92vh] flex items-center pt-28 pb-16 overflow-hidden">
        <div
          class="absolute inset-0 will-change-transform"
          [style.transform]="'translateY(' + parallaxOffset() + 'px)'"
        >
          <div
            class="w-full h-full bg-cover bg-center animate-hero-zoom"
            style="background-image: url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2000&q=85');"
          ></div>
        </div>
        <div class="absolute inset-0 bg-black/50"></div>

        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full grid lg:grid-cols-12 gap-10 items-center">
          <!-- Left Editorial Copy -->
          <div class="lg:col-span-7 space-y-5 text-white">
            <h1 class="text-4xl sm:text-5xl font-light tracking-tight leading-tight animate-fade-up">
              O sistema ideal para gerenciar seus imóveis está aqui
            </h1>
            <p class="text-base sm:text-lg text-white/85 max-w-xl font-light leading-relaxed animate-fade-up delay-100">
              Organize imóveis de venda e aluguel, compartilhe páginas profissionais no WhatsApp e acompanhe cada cliente do primeiro contato ao fechamento.
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-2 animate-fade-up delay-200">
              <a
                href="#contato"
                class="px-6 py-2.5 border border-white text-white text-xs font-semibold tracking-widest uppercase hover:bg-white hover:text-[#1B2430] transition-all duration-200"
              >
                Contato
              </a>
              <a
                href="#recursos"
                class="px-6 py-2.5 bg-[#CFA041] hover:bg-[#b88c35] hover:-translate-y-0.5 text-white text-xs font-semibold tracking-widest uppercase transition-all duration-200 shadow-sm"
              >
                Conheça-nos
              </a>
            </div>
          </div>

          <!-- Right Clean White Login Card -->
          <div class="lg:col-span-5 animate-fade-up delay-300">
            <div class="bg-white rounded-sm shadow-2xl p-6 sm:p-8 border-t-4 border-[#CFA041] transition-shadow duration-300 hover:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)]">
              <div class="mb-6">
                <h2 class="text-xl font-semibold text-[#1B2430]">Área do Corretor</h2>
                <p class="text-sm text-slate-500 mt-1">
                  Entre com seu e-mail e senha para acessar o painel.
                </p>
              </div>

              <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
                @if (errorMessage()) {
                  <div class="rounded-sm bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700 animate-fade-up">
                    {{ errorMessage() }}
                  </div>
                }

                <div class="space-y-1.5">
                  <label for="email" class="text-xs font-semibold uppercase tracking-wider text-slate-600">E-mail</label>
                  <input
                    z-input
                    id="email"
                    type="email"
                    formControlName="email"
                    placeholder="seu@email.com"
                    autocomplete="email"
                    class="w-full rounded-sm border-slate-300 text-slate-800"
                  />
                </div>

                <div class="space-y-1.5">
                  <label for="password" class="text-xs font-semibold uppercase tracking-wider text-slate-600">Senha</label>
                  <div class="relative">
                    <input
                      z-input
                      id="password"
                      [type]="showPassword() ? 'text' : 'password'"
                      formControlName="password"
                      placeholder="••••••••"
                      autocomplete="current-password"
                      class="w-full pr-10 rounded-sm border-slate-300 text-slate-800"
                    />
                    <button
                      type="button"
                      (click)="showPassword.set(!showPassword())"
                      class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  class="w-full py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer"
                  [disabled]="loading() || form.invalid"
                >
                  {{ loading() ? 'Entrando...' : 'Entrar' }}
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- Subtle scroll cue -->
        <a
          href="#recursos"
          aria-label="Rolar para recursos"
          class="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-1 text-white/70 hover:text-white transition-colors"
        >
          <span class="text-[10px] uppercase tracking-[0.25em]">Explorar</span>
          <svg class="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </a>
      </section>

      <!-- Clean Features Section with Scroll Reveal -->
      <section id="recursos" class="py-20 bg-[#F6F7F9]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="text-center max-w-xl mx-auto mb-14 reveal">
            <h2 class="text-3xl font-light text-[#1B2430]">Feito para a rotina do corretor</h2>
            <div class="flex flex-col items-center gap-1 my-3">
              <span class="w-16 h-[2px] bg-[#CFA041]"></span>
              <span class="w-8 h-[1px] bg-[#CFA041]/60"></span>
            </div>
            <p class="text-sm text-slate-500">
              Simples de usar no celular, completo para gerenciar sua carteira de venda e locação.
            </p>
          </div>

          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
                </svg>
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Venda e Aluguel</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Cadastre valores, condomínio, IPTU, características e fotos com controle rápido de status.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 group" style="transition-delay: 80ms;">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path stroke-linecap="round" stroke-linejoin="round" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Link para WhatsApp</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Cada imóvel gera uma página limpa e profissional para enviar ao cliente em vez de fotos soltas.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 group" style="transition-delay: 160ms;">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                </svg>
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Clientes &amp; Match</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Organize interessados por etapa e encontre rapidamente os imóveis que combinam com cada perfil.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 group" style="transition-delay: 240ms;">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Agenda de Visitas</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Acompanhe visitas marcadas e mantenha seu histórico de atendimento sempre em dia.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Second Parallax Band -->
      <section
        id="destaques"
        class="relative py-24 bg-cover bg-center bg-fixed"
        style="background-image: url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=80');"
      >
        <div class="absolute inset-0 bg-[#1B2430]/75"></div>
        <div class="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center text-white space-y-4 reveal">
          <h2 class="text-3xl font-light">Mais organização, mais negócios fechados</h2>
          <p class="text-white/80 text-sm sm:text-base font-light">
            Cada corretor possui acesso individual e carteira privada, com segurança e praticidade no dia a dia.
          </p>
          <div class="pt-2">
            <button
              type="button"
              (click)="focusLogin()"
              class="px-7 py-2.5 bg-[#CFA041] hover:bg-[#b88c35] hover:-translate-y-0.5 text-white text-xs font-semibold tracking-widest uppercase transition-all duration-200 cursor-pointer"
            >
              Acessar Área do Corretor
            </button>
          </div>
        </div>
      </section>

      <!-- Clean Charcoal Footer -->
      <footer id="contato" class="bg-[#1B2430] text-slate-300 py-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="grid sm:grid-cols-3 gap-8 pb-8 border-b border-white/10">
            <div class="space-y-3">
              <div class="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-sm">
                <svg class="w-5 h-5 text-[#CFA041]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
                </svg>
                <span class="text-sm font-extrabold text-[#1B2430]">CORRETOR<span class="text-[#CFA041]">PRO</span></span>
              </div>
              <p class="text-sm text-slate-400">
                Sistema de gestão imobiliária para corretores autônomos e imobiliárias.
              </p>
            </div>

            <div class="space-y-2">
              <h4 class="text-xs font-semibold uppercase tracking-widest text-[#CFA041]">Navegação</h4>
              <ul class="space-y-1.5 text-sm">
                <li><a href="#inicio" class="hover:text-white transition-colors">Home</a></li>
                <li><a href="#recursos" class="hover:text-white transition-colors">Recursos</a></li>
                <li><a href="#destaques" class="hover:text-white transition-colors">Para Corretores</a></li>
              </ul>
            </div>

            <div class="space-y-2">
              <h4 class="text-xs font-semibold uppercase tracking-widest text-[#CFA041]">Contato</h4>
              <p class="text-sm text-slate-400">(18) 99999-0000</p>
              <p class="text-sm text-slate-400">contato&#64;corretorpro.com.br</p>
            </div>
          </div>

          <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>© 2026 CorretorPro. Todos os direitos reservados.</span>
            <span>CRM Imobiliário</span>
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class LoginComponent implements AfterViewInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly el: ElementRef<HTMLElement> = inject(ElementRef);

  private observer?: IntersectionObserver;

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly scrolled = signal(false);
  readonly parallaxOffset = signal(0);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  ngAfterViewInit(): void {
    const targets = this.el.nativeElement.querySelectorAll<HTMLElement>('.reveal');
    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.observer?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );
    targets.forEach((t) => this.observer?.observe(t));
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY || 0;
    this.scrolled.set(y > 30);
    this.parallaxOffset.set(Math.min(y * 0.35, 220));
  }

  focusLogin(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => document.getElementById('email')?.focus(), 350);
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading()) return;

    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.router.navigate([res.broker.mustChangePassword ? '/change-password' : '/properties']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const problem = err.error as ProblemDetail | undefined;
        this.errorMessage.set(problem?.detail || 'Não foi possível fazer login. Verifique se o servidor está rodando.');
      },
    });
  }
}
