import { HttpErrorResponse } from '@angular/common/http';
import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  FileUp,
  Globe,
  Link2,
  LucideAngularModule,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-angular';
import { ZardInputComponent } from '@/shared/components/input';
import { BrokerPlan, ProblemDetail } from '../../../core/models/auth.models';
import { AuthService } from '../../../core/services/auth.service';
import { PlanPricingService } from '../../../core/services/plan-pricing.service';
import { BrandLogoComponent } from '../../../shared/components/brand-logo/brand-logo.component';
import { FaqData, FaqScrollerComponent } from '../../../shared/components/faq-scroller/faq-scroller.component';

interface PricingTier {
  planKey: BrokerPlan;
  name: string;
  description: string;
  monthlyPrice: string;
  yearlyPrice: string;
  cta: string;
  featured: boolean;
  features: string[];
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, ZardInputComponent, FaqScrollerComponent, BrandLogoComponent, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen flex flex-col bg-white text-slate-800">
      <!-- Floating Morphing Header -->
      <header class="fixed top-0 inset-x-0 z-50 transition-all duration-300" [class]="scrolled() ? 'px-4 pt-3' : 'px-0 pt-0'">
        <div
          class="mx-auto transition-all duration-300"
          [class]="scrolled()
            ? 'max-w-6xl rounded-md bg-[#1B2430]/95 backdrop-blur-md border border-white/10 shadow-xl'
            : 'max-w-full bg-gradient-to-b from-black/75 via-black/40 to-transparent border-b border-white/10'"
        >
          <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <!-- Brand -->
            <a href="#inicio" (click)="scrollTo($event, 'inicio')" class="hover:opacity-90 transition-opacity">
              <app-brand-logo theme="dark" size="md" [showSubtitle]="true" />
            </a>

            <!-- Desktop Menu -->
            <nav class="hidden md:flex items-center gap-1 text-sm font-medium text-white/90">
              <a href="#inicio" (click)="scrollTo($event, 'inicio')" class="px-3 py-1.5 rounded-sm hover:bg-white/10 hover:text-white transition-colors">Home</a>
              <a href="#recursos" (click)="scrollTo($event, 'recursos')" class="px-3 py-1.5 rounded-sm hover:bg-white/10 hover:text-white transition-colors">Recursos</a>
              <a href="#destaques" (click)="scrollTo($event, 'destaques')" class="px-3 py-1.5 rounded-sm hover:bg-white/10 hover:text-white transition-colors">Para Corretores</a>
              <a href="#planos" (click)="scrollTo($event, 'planos')" class="px-3 py-1.5 rounded-sm hover:bg-white/10 hover:text-white transition-colors">Planos</a>
              <a href="#faq" (click)="scrollTo($event, 'faq')" class="px-3 py-1.5 rounded-sm hover:bg-white/10 hover:text-white transition-colors">Dúvidas</a>
              <a href="#contato" (click)="scrollTo($event, 'contato')" class="px-3 py-1.5 rounded-sm hover:bg-white/10 hover:text-white transition-colors">Contato</a>
            </nav>

            <!-- Right CTA + Mobile Toggle -->
            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="focusLogin()"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] active:scale-[0.98] text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                <span class="hidden sm:inline">Área do Corretor</span>
                <span class="sm:hidden">Entrar</span>
              </button>

              <button
                type="button"
                (click)="mobileMenuOpen.set(!mobileMenuOpen())"
                aria-label="Menu"
                class="md:hidden h-9 w-9 rounded-sm border border-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                @if (mobileMenuOpen()) { ✕ } @else { ☰ }
              </button>
            </div>
          </div>

          <!-- Mobile Dropdown -->
          @if (mobileMenuOpen()) {
            <nav class="md:hidden px-4 pb-4 pt-2 border-t border-white/10 bg-[#1B2430] flex flex-col gap-1 text-sm text-white">
              <a href="#inicio" (click)="scrollTo($event, 'inicio')" class="px-3 py-2 rounded-sm hover:bg-white/10">Home</a>
              <a href="#recursos" (click)="scrollTo($event, 'recursos')" class="px-3 py-2 rounded-sm hover:bg-white/10">Recursos</a>
              <a href="#destaques" (click)="scrollTo($event, 'destaques')" class="px-3 py-2 rounded-sm hover:bg-white/10">Para Corretores</a>
              <a href="#planos" (click)="scrollTo($event, 'planos')" class="px-3 py-2 rounded-sm hover:bg-white/10">Planos</a>
              <a href="#faq" (click)="scrollTo($event, 'faq')" class="px-3 py-2 rounded-sm hover:bg-white/10">Dúvidas</a>
              <a href="#contato" (click)="scrollTo($event, 'contato')" class="px-3 py-2 rounded-sm hover:bg-white/10">Contato</a>
            </nav>
          }
        </div>
      </header>

      <!-- Clean Architectural Hero (no scroll flicker) -->
      <section
        id="inicio"
        class="relative min-h-[92vh] flex items-center pt-24 pb-16 bg-cover bg-center bg-[#1B2430]"
        style="background-image: url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2000&q=85');"
      >
        <div class="absolute inset-0 bg-gradient-to-br from-[#1B2430]/80 via-black/50 to-[#1B2430]/75"></div>

        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full grid lg:grid-cols-12 gap-10 items-center">
          <!-- Left Copy -->
          <div class="lg:col-span-7 space-y-5 text-white">
            <span class="inline-block px-3 py-1 rounded-sm bg-white/10 border border-white/15 text-[#CFA041] text-[11px] font-semibold uppercase tracking-[0.2em] animate-fade-up">
              Plataforma Completa • Site + CRM + BioLink
            </span>
            <h1 class="text-4xl sm:text-5xl font-light tracking-tight leading-tight animate-fade-up delay-100">
              Venda mais imóveis com seu <span class="font-semibold text-[#CFA041]">site próprio</span> e CRM inteligente
            </h1>
            <p class="text-base sm:text-lg text-white/85 max-w-xl font-light leading-relaxed animate-fade-up delay-200">
              Portal com seu domínio, botão de WhatsApp que cria leads no funil automaticamente, BioLink para o Instagram, agenda semanal e importação de imóveis em 1 clique.
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-2 animate-fade-up delay-300">
              <a
                href="#planos"
                (click)="scrollTo($event, 'planos')"
                class="px-6 py-3 bg-[#CFA041] hover:bg-[#b88c35] hover:-translate-y-0.5 text-white text-xs font-semibold tracking-widest uppercase transition-all duration-200 shadow-md"
              >
                Ver Planos e Começar
              </a>
              <a
                href="#recursos"
                (click)="scrollTo($event, 'recursos')"
                class="px-6 py-3 border border-white text-white text-xs font-semibold tracking-widest uppercase hover:bg-white hover:text-[#1B2430] transition-all duration-200"
              >
                Conheça os Recursos
              </a>
            </div>
            <div class="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 text-xs text-white/80 animate-fade-up delay-300">
              <span class="inline-flex items-center gap-1.5">
                <lucide-icon [img]="CheckCircle2Icon" class="w-4 h-4 text-[#CFA041]" />
                Importe sua carteira via XML/CSV
              </span>
              <span class="inline-flex items-center gap-1.5">
                <lucide-icon [img]="CheckCircle2Icon" class="w-4 h-4 text-[#CFA041]" />
                Domínio próprio (.com.br)
              </span>
              <span class="inline-flex items-center gap-1.5">
                <lucide-icon [img]="CheckCircle2Icon" class="w-4 h-4 text-[#CFA041]" />
                Sem taxa de implantação
              </span>
            </div>
          </div>

          <!-- Right Clean White Login Card -->
          <div class="lg:col-span-5 animate-fade-up delay-300">
            <div class="bg-white rounded-sm shadow-2xl p-6 sm:p-8 border-t-4 border-[#CFA041]">
              <div class="mb-6">
                <h2 class="text-xl font-semibold text-[#1B2430]">Área do Corretor</h2>
                <p class="text-sm text-slate-500 mt-1">
                  Entre com seu e-mail e senha para acessar o painel.
                </p>
              </div>

              <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
                @if (errorMessage()) {
                  <div class="rounded-sm bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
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
      </section>

      <!-- Migration Highlight Strip -->
      <section class="bg-[#1B2430] border-y border-white/10 py-6 text-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-3 text-center md:text-left">
            <div class="w-10 h-10 rounded-sm bg-[#CFA041]/15 text-[#CFA041] flex items-center justify-center shrink-0">
              <lucide-icon [img]="FileUpIcon" class="w-5 h-5" />
            </div>
            <div>
              <div class="text-sm font-semibold">Já usa outro sistema? Traga todos os seus imóveis em segundos</div>
              <div class="text-xs text-white/70">Importação automática de fotos, descrições e preços via XML ou CSV.</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <span class="px-3 py-1 rounded-sm bg-white/10 text-white/90">Villareal</span>
            <span class="px-3 py-1 rounded-sm bg-white/10 text-white/90">Kenlo / VRSync</span>
            <span class="px-3 py-1 rounded-sm bg-white/10 text-white/90">Grupo Pro</span>
            <span class="px-3 py-1 rounded-sm bg-white/10 text-white/90">Planilha CSV</span>
          </div>
        </div>
      </section>

      <!-- Recursos Section -->
      <section id="recursos" class="py-20 bg-[#F6F7F9]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6">
          <div class="text-center max-w-2xl mx-auto mb-14 reveal">
            <span class="text-xs font-semibold uppercase tracking-[0.2em] text-[#CFA041]">Tudo em uma plataforma</span>
            <h2 class="text-3xl sm:text-4xl font-light text-[#1B2430] mt-2">Tudo que o corretor moderno precisa para vender mais</h2>
            <div class="flex flex-col items-center gap-1 my-3">
              <span class="w-16 h-[2px] bg-[#CFA041]"></span>
              <span class="w-8 h-[1px] bg-[#CFA041]/60"></span>
            </div>
            <p class="text-sm text-slate-500">
              Chega de pagar site, CRM, Linktree e planilhas separados. O Kaza reúne tudo com visual profissional e rápido no celular.
            </p>
          </div>

          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4">
                <lucide-icon [img]="GlobeIcon" class="w-5 h-5" />
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Site Próprio &amp; SEO</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Portal white-label com sua logo, domínio .com.br, SEO automático para o Google, Open Graph e Meta Pixel.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4">
                <lucide-icon [img]="MessageCircleIcon" class="w-5 h-5" />
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">WhatsApp que Captura Leads</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Botão flutuante com setores de atendimento que salva automaticamente o lead no seu CRM antes de abrir o WhatsApp.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4">
                <lucide-icon [img]="UsersIcon" class="w-5 h-5" />
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">CRM Kanban &amp; Histórico</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Funil visual, ficha completa do cliente com timeline de interações, alertas de follow-up e Match automático.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4">
                <lucide-icon [img]="SparklesIcon" class="w-5 h-5" />
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Qualidade 0–100 &amp; IA</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Score automático que mostra o que falta em cada anúncio para vender mais + geração de descrição com IA.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4">
                <lucide-icon [img]="Link2Icon" class="w-5 h-5" />
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">BioLink para Instagram</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Página pronta estilo Linktree com sua foto, CRECI, botão para o catálogo, WhatsApp, financiamento e redes sociais.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4">
                <lucide-icon [img]="CalendarDaysIcon" class="w-5 h-5" />
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Agenda Semanal de Visitas</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Alterne entre lista e calendário semanal (Seg–Dom) com avisos automáticos de compromissos atrasados.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4">
                <lucide-icon [img]="BarChart3Icon" class="w-5 h-5" />
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Métricas &amp; Relatórios</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Ranking de imóveis mais vistos, mapa da carteira, taxa de conversão por origem e exportação em CSV e PDF.
              </p>
            </div>

            <div class="reveal bg-white border border-slate-200/80 p-6 rounded-sm shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
              <div class="w-10 h-10 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center mb-4">
                <lucide-icon [img]="Building2Icon" class="w-5 h-5" />
              </div>
              <h3 class="font-semibold text-[#1B2430] mb-1.5">Comissões &amp; Equipe</h3>
              <p class="text-sm text-slate-500 leading-relaxed">
                Controle financeiro de vendas e aluguéis, metas mensais e gestão de múltiplos corretores na imobiliária.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Para Corretores Showcase Band -->
      <section
        id="destaques"
        class="relative py-24 bg-cover bg-center bg-[#1B2430]"
        style="background-image: url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85');"
      >
        <div class="absolute inset-0 bg-[#1B2430]/82"></div>
        <div class="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 text-white space-y-10 reveal">
          <div class="text-center max-w-2xl mx-auto space-y-3">
            <span class="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-[#CFA041]">
              Para Corretores &amp; Imobiliárias
            </span>
            <h2 class="text-3xl sm:text-4xl font-light">Seu próprio portal com a sua marca</h2>
            <p class="text-white/80 text-sm sm:text-base font-light">
              Configure logo, banner, cor de destaque e link personalizado em minutos — sem precisar contratar site separado.
            </p>
          </div>

          <div class="grid md:grid-cols-3 gap-6">
            <div class="bg-white/5 border border-white/10 rounded-sm p-6 space-y-2">
              <div class="text-[#CFA041] text-sm font-bold uppercase tracking-wider">01. White-label</div>
              <p class="text-sm text-white/80 leading-relaxed">Seu cliente acessa o link e vê sua logo, seu CRECI, sua bio e suas cores em todas as páginas.</p>
            </div>
            <div class="bg-white/5 border border-white/10 rounded-sm p-6 space-y-2">
              <div class="text-[#CFA041] text-sm font-bold uppercase tracking-wider">02. Carteira Isolada</div>
              <p class="text-sm text-white/80 leading-relaxed">Arquitetura multi-tenant segura: seus imóveis, leads e visitas pertencem somente à sua conta.</p>
            </div>
            <div class="bg-white/5 border border-white/10 rounded-sm p-6 space-y-2">
              <div class="text-[#CFA041] text-sm font-bold uppercase tracking-wider">03. Pronto para Celular</div>
              <p class="text-sm text-white/80 leading-relaxed">Suba fotos da galeria, copie o link e envie no WhatsApp do cliente direto da visita.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Pricing Section (Planos) -->
      <section id="planos" class="py-20 bg-[#F6F7F9] border-t border-slate-200/70">
        <div class="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div class="text-center max-w-2xl mx-auto mb-10 reveal">
            <span class="text-xs font-semibold uppercase tracking-[0.2em] text-[#CFA041]">Planos Transparentes</span>
            <h2 class="text-3xl sm:text-4xl font-light text-[#1B2430] mt-2">Escolha o plano ideal para sua carteira</h2>
            <div class="flex flex-col items-center gap-1 my-3">
              <span class="w-16 h-[2px] bg-[#CFA041]"></span>
              <span class="w-8 h-[1px] bg-[#CFA041]/60"></span>
            </div>
            <p class="text-sm text-slate-500">
              Sem taxa de implantação e sem fidelidade. Comece hoje e evolua conforme sua carteira cresce.
            </p>

            <!-- Monthly / Yearly Toggle -->
            <div class="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-sm p-1 mt-6 shadow-xs">
              <button
                type="button"
                (click)="billingCycle.set('monthly')"
                class="px-4 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                [class]="billingCycle() === 'monthly' ? 'bg-[#1B2430] text-white' : 'text-slate-600 hover:text-[#1B2430]'"
              >
                Mensal
              </button>
              <button
                type="button"
                (click)="billingCycle.set('yearly')"
                class="px-4 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5"
                [class]="billingCycle() === 'yearly' ? 'bg-[#CFA041] text-white' : 'text-slate-600 hover:text-[#1B2430]'"
              >
                <span>Anual</span>
                <span class="text-[10px] px-1.5 py-0.5 rounded-sm bg-black/15">-20%</span>
              </button>
            </div>
          </div>

          <div class="grid lg:grid-cols-3 gap-7 items-stretch">
            @for (tier of pricingTiers(); track tier.name) {
              <div
                class="reveal relative flex flex-col rounded-sm transition-all duration-300"
                [class]="tier.featured
                  ? 'bg-[#1B2430] text-white border-2 border-[#CFA041] shadow-2xl md:-translate-y-2'
                  : 'bg-white text-slate-800 border border-slate-200 shadow-xs hover:shadow-md'"
              >
                @if (tier.featured) {
                  <span class="absolute -top-3 right-5 px-3 py-0.5 rounded-sm bg-[#CFA041] text-white text-[10px] font-bold uppercase tracking-widest shadow-sm">
                    Mais Popular
                  </span>
                }

                <div class="p-7 border-b" [class]="tier.featured ? 'border-white/10' : 'border-slate-100'">
                  <h3 class="text-sm font-bold uppercase tracking-widest" [class]="tier.featured ? 'text-[#CFA041]' : 'text-[#1B2430]'">
                    {{ tier.name }}
                  </h3>
                  <p class="text-xs mt-1.5" [class]="tier.featured ? 'text-slate-300' : 'text-slate-500'">
                    {{ tier.description }}
                  </p>
                  <div class="mt-5 flex items-baseline gap-1.5">
                    <span class="text-4xl font-bold tracking-tight" [class]="tier.featured ? 'text-white' : 'text-[#1B2430]'">
                      {{ billingCycle() === 'yearly' ? tier.yearlyPrice : tier.monthlyPrice }}
                    </span>
                    @if (tier.monthlyPrice !== 'Sob consulta') {
                      <span class="text-xs" [class]="tier.featured ? 'text-slate-400' : 'text-slate-500'">/mês</span>
                    }
                  </div>
                </div>

                <div class="p-6 flex-1 flex flex-col justify-between space-y-6">
                  <div class="space-y-3">
                    <p class="text-[11px] font-bold uppercase tracking-wider" [class]="tier.featured ? 'text-slate-400' : 'text-slate-400'">
                      O que está incluído:
                    </p>
                    <ul class="space-y-2.5 text-sm">
                      @for (feat of tier.features; track feat) {
                        <li class="flex items-start gap-2.5">
                          <span class="font-bold text-[#CFA041] mt-0.5">✓</span>
                          <span [class]="tier.featured ? 'text-slate-200' : 'text-slate-600'">{{ feat }}</span>
                        </li>
                      }
                    </ul>
                  </div>

                  <a
                    [routerLink]="['/signup']"
                    [queryParams]="{ plan: tier.planKey }"
                    class="w-full py-2.5 rounded-sm text-center text-xs font-semibold uppercase tracking-widest transition-colors"
                    [class]="tier.featured
                      ? 'bg-[#CFA041] hover:bg-[#b88c35] text-white'
                      : 'bg-[#1B2430] hover:bg-slate-800 text-white'"
                  >
                    {{ tier.cta }} →
                  </a>
                </div>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- FAQ Horizontal Scroller Section -->
      <section id="faq" class="py-20 bg-white border-t border-slate-200/70">
        <app-faq-scroller [data]="faqData" />
      </section>

      <!-- Contact CTA Strip + Polished Multi-Column Footer -->
      <footer id="contato" class="bg-[#1B2430] text-slate-300 border-t-4 border-[#CFA041]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            <!-- Brand & Bio -->
            <div class="lg:col-span-5 space-y-4">
              <app-brand-logo theme="dark" size="md" [showSubtitle]="true" />
              <p class="text-sm text-slate-400 leading-relaxed max-w-sm">
                Plataforma completa de gestão imobiliária para corretores autônomos e imobiliárias: imóveis, portal personalizado, funil de leads, match e agenda em um só lugar.
              </p>
            </div>

            <!-- Navigation -->
            <div class="lg:col-span-2 space-y-3">
              <h4 class="text-xs font-bold uppercase tracking-widest text-[#CFA041]">Navegação</h4>
              <ul class="space-y-2 text-sm text-slate-400">
                <li><a href="#inicio" (click)="scrollTo($event, 'inicio')" class="hover:text-white transition-colors">Home</a></li>
                <li><a href="#recursos" (click)="scrollTo($event, 'recursos')" class="hover:text-white transition-colors">Recursos</a></li>
                <li><a href="#destaques" (click)="scrollTo($event, 'destaques')" class="hover:text-white transition-colors">Para Corretores</a></li>
                <li><a href="#planos" (click)="scrollTo($event, 'planos')" class="hover:text-white transition-colors">Planos</a></li>
                <li><a href="#faq" (click)="scrollTo($event, 'faq')" class="hover:text-white transition-colors">Dúvidas</a></li>
              </ul>
            </div>

            <!-- Solutions -->
            <div class="lg:col-span-2 space-y-3">
              <h4 class="text-xs font-bold uppercase tracking-widest text-[#CFA041]">Plataforma</h4>
              <ul class="space-y-2 text-sm text-slate-400">
                <li><button type="button" (click)="focusLogin()" class="hover:text-white transition-colors cursor-pointer">Área do Corretor</button></li>
                <li><span class="text-slate-500">Portal White-label</span></li>
                <li><span class="text-slate-500">Funil &amp; Match</span></li>
                <li><span class="text-slate-500">Agenda de Visitas</span></li>
              </ul>
            </div>

            <!-- Contact -->
            <div class="lg:col-span-3 space-y-3">
              <h4 class="text-xs font-bold uppercase tracking-widest text-[#CFA041]">Atendimento</h4>
              <div class="space-y-2 text-sm text-slate-400">
                <p class="flex items-center gap-2"><span class="text-[#CFA041]">☎</span> (18) 99999-0000</p>
                <p class="flex items-center gap-2"><span class="text-[#CFA041]">✉</span> contato&#64;kaza.app.br</p>
                <p class="text-xs text-slate-500 pt-1">Seg. a Sex. • 08h às 18h</p>
              </div>
            </div>
          </div>

          <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>© 2026 Kaza. Todos os direitos reservados.</span>
            <div class="flex items-center gap-4">
              <a routerLink="/termos" class="hover:text-white transition-colors">Termos de Uso</a>
              <a routerLink="/privacidade" class="hover:text-white transition-colors">Política de Privacidade (LGPD)</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class LoginComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly planPricingService = inject(PlanPricingService);
  private readonly router = inject(Router);
  private readonly el: ElementRef<HTMLElement> = inject(ElementRef);

  private observer?: IntersectionObserver;

  readonly CheckCircle2Icon = CheckCircle2;
  readonly FileUpIcon = FileUp;
  readonly GlobeIcon = Globe;
  readonly MessageCircleIcon = MessageCircle;
  readonly UsersIcon = Users;
  readonly SparklesIcon = Sparkles;
  readonly Link2Icon = Link2;
  readonly CalendarDaysIcon = CalendarDays;
  readonly BarChart3Icon = BarChart3;
  readonly Building2Icon = Building2;

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly scrolled = signal(false);
  readonly mobileMenuOpen = signal(false);
  readonly billingCycle = signal<'monthly' | 'yearly'>('monthly');

  readonly pricingTiers = signal<PricingTier[]>([
    {
      planKey: 'ESSENTIAL',
      name: 'Essencial',
      description: 'Ideal para corretores autônomos organizando sua carteira com 5 dias grátis',
      monthlyPrice: 'R$ 49',
      yearlyPrice: 'R$ 39',
      cta: 'Testar 5 dias grátis',
      featured: false,
      features: [
        'Até 300 imóveis ativos (venda e aluguel)',
        'Portal público Kaza + páginas com prévia no WhatsApp',
        'BioLink (Linktree imobiliário) para a bio do Instagram',
        'Mapa interativo, visão Satélite e Simulador de Financiamento',
        'Gestão de leads em lista + Agenda de visitas',
        'Score de Qualidade do Anúncio automático',
      ],
    },
    {
      planKey: 'PRO',
      name: 'Profissional',
      description: 'O favorito de quem quer fechar mais negócios todo mês — 5 dias grátis',
      monthlyPrice: 'R$ 99',
      yearlyPrice: 'R$ 79',
      cta: 'Assinar Profissional',
      featured: true,
      features: [
        'Imóveis e fotos ilimitados + 5 dias grátis',
        'Importação em massa via XML (VRSync, VivaReal, Kenlo) e CSV',
        'Portal White-label (logo, banner, cores, redes e domínio próprio)',
        'Funil Kanban (arrastar e soltar) + Match Automático de clientes',
        'Financeiro & Comissões (VGV, meta mensal e parceria com N corretores)',
        'Geração de descrição de anúncio com IA + Métricas de acessos',
        'BioLink personalizado + Locais próximos automáticos no mapa',
      ],
    },
    {
      planKey: 'ENTERPRISE',
      name: 'Imobiliária',
      description: 'Para equipes com múltiplos corretores, gestão centralizada e portal unificado',
      monthlyPrice: 'R$ 299',
      yearlyPrice: 'R$ 249',
      cta: 'Contratar Imobiliária',
      featured: false,
      features: [
        'Tudo do plano Profissional + 5 dias grátis',
        'Gestão de equipe multi-corretor com acessos individuais',
        'Atribuição de imóveis, leads e visitas por corretor',
        'Portal público unificado exibindo o corretor responsável em cada imóvel',
        'Controle de comissão padrão (%) da equipe + Dashboard consolidado',
        'Implantação assistida e suporte prioritário no WhatsApp',
      ],
    },
  ]);

  ngOnInit(): void {
    this.planPricingService.listPublic().subscribe({
      next: (plans) => {
        if (!plans || plans.length === 0) return;
        const map = new Map(plans.map((p) => [p.planKey, p]));
        this.pricingTiers.update((tiers) =>
          tiers.map((tier) => {
            const cfg = map.get(tier.planKey);
            if (!cfg) return tier;
            return {
              ...tier,
              monthlyPrice: cfg.customQuote ? 'Sob consulta' : this.formatPlanPrice(cfg.monthlyPrice),
              yearlyPrice: cfg.customQuote ? 'Sob consulta' : this.formatPlanPrice(cfg.yearlyPrice),
            };
          }),
        );
      },
    });
  }

  private formatPlanPrice(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
    }).format(value);
  }

  readonly faqData: FaqData = {
    mainTitle: 'Perguntas Frequentes',
    mainSubtitle:
      'Tire suas dúvidas sobre a Kaza. Se precisar de algo específico, fale com a gente.',
    rows: [
      {
        id: 'row1',
        speed: '60s',
        direction: 'left',
        faqItems: [
          {
            id: 'q1',
            question: 'Posso cadastrar imóveis de venda e aluguel?',
            answer:
              'Sim! Cada imóvel pode ser cadastrado para venda, aluguel ou ambos, com valores separados, condomínio, IPTU e controle rápido de status.',
          },
          {
            id: 'q2',
            question: 'Meus clientes e imóveis ficam privados?',
            answer:
              'Totalmente. O sistema é multi-tenant: cada corretor acessa apenas a própria carteira, leads e agenda, com isolamento garantido no servidor.',
          },
          {
            id: 'q3',
            question: 'Como funciona o link para enviar no WhatsApp?',
            answer:
              'Cada imóvel disponível gera uma página profissional com fotos, visão de satélite, localização e formulário de interesse ligado direto ao seu funil.',
          },
        ],
      },
      {
        id: 'row2',
        speed: '45s',
        direction: 'right',
        faqItems: [
          {
            id: 'q4',
            question: 'Posso personalizar meu portal com minha logo e cores?',
            answer:
              'Sim! Na aba Meu Perfil você configura sua logo, banner de capa, cor de destaque, CRECI, bio e um link personalizado para mandar aos clientes.',
          },
          {
            id: 'q5',
            question: 'Como funciona o Match Automático de imóveis?',
            answer:
              'No funil de clientes, o botão Match cruza automaticamente finalidade, tipo e orçamento do lead com sua carteira disponível para você avisar o cliente em 1 clique.',
          },
          {
            id: 'q6',
            question: 'Funciona bem no celular enquanto estou na rua?',
            answer:
              'Sim! Todo o painel foi pensado para uso rápido no celular, incluindo preenchimento automático de endereço por CEP e upload direto da galeria.',
          },
        ],
      },
      {
        id: 'row3',
        speed: '70s',
        direction: 'left',
        faqItems: [
          {
            id: 'q7',
            question: 'Meus clientes precisam criar conta para ver os imóveis?',
            answer:
              'Não! O acesso ao seu portal público e às páginas de imóveis é 100% livre, sem barreiras, para maximizar os contatos no WhatsApp.',
          },
          {
            id: 'q8',
            question: 'O sistema ajuda a escrever a descrição do imóvel?',
            answer:
              'Sim! No cadastro de imóvel existe um botão de IA que gera uma descrição comercial completa em português a partir das características preenchidas.',
          },
          {
            id: 'q9',
            question: 'Como faço para ativar minha conta de corretor?',
            answer:
              'Basta entrar em contato com o administrador. Sua conta é criada na hora com uma senha temporária que você altera no primeiro acesso.',
          },
        ],
      },
    ],
  };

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
    this.scrolled.set((window.scrollY || 0) > 40);
  }

  scrollTo(event: Event, sectionId: string): void {
    event.preventDefault();
    this.mobileMenuOpen.set(false);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  focusLogin(): void {
    this.mobileMenuOpen.set(false);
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
        const target = res.broker.mustChangePassword
          ? '/change-password'
          : res.broker.role === 'ADMIN'
            ? '/admin/brokers'
            : '/dashboard';
        this.router.navigate([target]);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        const problem = err.error as ProblemDetail | undefined;
        this.errorMessage.set(problem?.detail || 'Não foi possível fazer login. Verifique se o servidor está rodando.');
      },
    });
  }
}
