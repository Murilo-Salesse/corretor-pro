import { CurrencyPipe } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import {
  ArrowUpRight,
  Award,
  Calendar,
  Clock,
  Facebook,
  FileText,
  Globe,
  Instagram,
  LayoutGrid,
  Linkedin,
  List as ListIcon,
  LucideAngularModule,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Send,
  SlidersHorizontal,
  TrendingDown,
  X,
  Youtube,
  Zap,
} from 'lucide-angular';
import { BrokerAttendant } from '../../../core/models/auth.models';
import {
  PROPERTY_PURPOSE_LABELS,
  PROPERTY_TYPE_LABELS,
  PropertyPurpose,
  PropertySummary,
  PropertyType,
  PublicPortal,
} from '../../../core/models/property.models';
import { LeadService } from '../../../core/services/lead.service';
import { buildSocialLinks, SocialLinkItem } from '../../../core/utils/social-links.util';
import { AppSelectComponent, SelectOption } from '../../../shared/components/app-select/app-select.component';
import { PropertyService } from '../../../core/services/property.service';

const FAVORITES_KEY = 'kaza_public_favorites';

@Component({
  selector: 'app-public-portal',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe, LucideAngularModule, AppSelectComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <!-- Clean Editorial Header -->
      <header
        class="fixed top-0 inset-x-0 z-[1100] transition-all duration-200 bg-white/95 backdrop-blur-md border-b"
        [class]="scrolled() ? 'border-slate-200/90 shadow-xs' : 'border-slate-200/60'"
      >
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            (click)="setTab('properties')"
            class="flex items-center gap-2.5 cursor-pointer hover:opacity-85 transition-opacity shrink-0"
          >
            @if (portal()?.broker?.logoUrl) {
              <img [src]="portal()!.broker.logoUrl!" [alt]="portal()!.broker.name" class="h-9 max-w-[160px] object-contain" />
            } @else {
              <span
                class="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                [style.background-color]="accentColor()"
              >
                {{ (portal()?.broker?.name || 'K').charAt(0).toUpperCase() }}
              </span>
              <span class="text-base font-bold tracking-tight text-[#1B2230]">
                {{ portal()?.broker?.name || 'Kaza' }}
              </span>
            }
          </button>

          <nav class="hidden md:flex items-center gap-7 h-full text-sm">
            <button
              type="button"
              (click)="setTab('properties')"
              class="relative h-full inline-flex items-center transition-colors cursor-pointer"
              [class]="activeTab() === 'properties' ? 'text-[#1B2230] font-semibold' : 'text-slate-500 hover:text-[#1B2230] font-medium'"
            >
              <span>Imóveis</span>
              @if (activeTab() === 'properties') {
                <span class="absolute bottom-0 inset-x-0 h-[2px] rounded-full" [style.background-color]="accentColor()"></span>
              }
            </button>
            <button
              type="button"
              (click)="setTab('about')"
              class="relative h-full inline-flex items-center transition-colors cursor-pointer"
              [class]="activeTab() === 'about' ? 'text-[#1B2230] font-semibold' : 'text-slate-500 hover:text-[#1B2230] font-medium'"
            >
              <span>Sobre</span>
              @if (activeTab() === 'about') {
                <span class="absolute bottom-0 inset-x-0 h-[2px] rounded-full" [style.background-color]="accentColor()"></span>
              }
            </button>
            <button
              type="button"
              (click)="setTab('financing')"
              class="relative h-full inline-flex items-center transition-colors cursor-pointer"
              [class]="activeTab() === 'financing' ? 'text-[#1B2230] font-semibold' : 'text-slate-500 hover:text-[#1B2230] font-medium'"
            >
              <span>Financiamento</span>
              @if (activeTab() === 'financing') {
                <span class="absolute bottom-0 inset-x-0 h-[2px] rounded-full" [style.background-color]="accentColor()"></span>
              }
            </button>
            <button
              type="button"
              (click)="setTab('contact')"
              class="relative h-full inline-flex items-center transition-colors cursor-pointer"
              [class]="activeTab() === 'contact' ? 'text-[#1B2230] font-semibold' : 'text-slate-500 hover:text-[#1B2230] font-medium'"
            >
              <span>Contato</span>
              @if (activeTab() === 'contact') {
                <span class="absolute bottom-0 inset-x-0 h-[2px] rounded-full" [style.background-color]="accentColor()"></span>
              }
            </button>
          </nav>

          <div class="flex items-center gap-3">
            @if (whatsappUrl(); as wa) {
              <a
                [href]="wa"
                target="_blank"
                rel="noopener"
                class="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90"
                [style.background-color]="'#1B2230'"
              >
                <lucide-icon [img]="MessageCircleIcon" [size]="14"></lucide-icon>
                <span>Falar no WhatsApp</span>
              </a>
            }
            <button
              type="button"
              (click)="mobileMenuOpen.set(!mobileMenuOpen())"
              class="md:hidden h-9 w-9 rounded-lg border border-slate-200 text-[#1B2230] flex items-center justify-center cursor-pointer hover:bg-slate-50"
              aria-label="Abrir menu"
            >
              @if (mobileMenuOpen()) {
                <lucide-icon [img]="XIcon" [size]="18"></lucide-icon>
              } @else {
                <span class="text-base leading-none">☰</span>
              }
            </button>
          </div>
        </div>

        <!-- Mobile Nav -->
        @if (mobileMenuOpen()) {
          <nav class="md:hidden px-4 pb-4 pt-2 border-t border-slate-200 bg-white flex flex-col gap-1 text-sm text-[#1B2230]">
            <button type="button" (click)="setTab('properties')" class="text-left px-3 py-2.5 rounded-lg hover:bg-slate-100 font-medium">Imóveis</button>
            <button type="button" (click)="setTab('about')" class="text-left px-3 py-2.5 rounded-lg hover:bg-slate-100 font-medium">Sobre</button>
            <button type="button" (click)="setTab('financing')" class="text-left px-3 py-2.5 rounded-lg hover:bg-slate-100 font-medium">Financiamento</button>
            <button type="button" (click)="setTab('contact')" class="text-left px-3 py-2.5 rounded-lg hover:bg-slate-100 font-medium">Contato</button>
          </nav>
        }
      </header>

      <!-- Spacer for fixed header -->
      <div class="h-16"></div>

      @if (notFound()) {
        <main class="flex-1 max-w-3xl w-full mx-auto px-4 py-16">
          <div class="bg-white border border-slate-200 rounded-md p-12 text-center space-y-2">
            <h1 class="text-2xl font-light text-[#1B2430]">Portal não encontrado</h1>
            <p class="text-sm text-slate-500">Verifique o link com o corretor responsável.</p>
          </div>
          <div class="mt-4 flex items-center justify-between flex-wrap gap-3">
            @if (catalogFullMode()) {
              <button
                type="button"
                (click)="exitFullCatalog()"
                class="text-xs font-semibold text-slate-600 hover:text-[#1B2430] underline underline-offset-4 cursor-pointer"
              >
                ← Voltar para a página inicial
              </button>
            } @else {
              <span></span>
              <button
                type="button"
                (click)="openFullCatalog()"
                class="text-sm font-semibold text-[#1B2430] hover:text-[#CFA041] underline underline-offset-4 cursor-pointer"
              >
                Ver todos os imóveis ({{ visibleProperties().length }}) →
              </button>
            }
          </div>

          @if (catalogFullMode() && totalCatalogPages() > 1) {
            <div class="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                [disabled]="currentPage() <= 1"
                (click)="goToPage(currentPage() - 1)"
                class="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#1B2430] disabled:opacity-40 text-xs font-semibold text-[#1B2430] cursor-pointer"
              >
                ← Anterior
              </button>
              <span class="text-xs font-semibold text-slate-600">
                Página {{ currentPage() }} de {{ totalCatalogPages() }}
              </span>
              <button
                type="button"
                [disabled]="currentPage() >= totalCatalogPages()"
                (click)="goToPage(currentPage() + 1)"
                class="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#1B2430] disabled:opacity-40 text-xs font-semibold text-[#1B2430] cursor-pointer"
              >
                Próxima →
              </button>
            </div>
          }
        </main>
      } @else if (activeTab() === 'about') {
        <!-- ABOUT TAB (Clean Editorial Magazine Layout) -->
        @if (portal()?.broker; as broker) {
          <main class="flex-1 bg-white">
            <section class="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
              <div class="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                <!-- Left Column: Editorial Story + Key Facts -->
                <div class="lg:col-span-7 space-y-6">
                  <div class="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                    <span class="w-8 h-[2px]" [style.background-color]="accentColor()"></span>
                    <span>Sobre{{ broker.startedYear ? ' · Desde ' + broker.startedYear : '' }}</span>
                  </div>

                  <h1 class="text-3xl sm:text-5xl font-bold text-[#1B2230] tracking-tight leading-[1.12]">
                    {{ broker.name }}
                  </h1>

                  @if (broker.bio) {
                    <p class="text-base text-slate-600 whitespace-pre-line leading-[1.8]">
                      {{ broker.bio }}
                    </p>
                  } @else {
                    <p class="text-base text-slate-600 leading-[1.8]">
                      Atendimento próximo, transparência em cada etapa e curadoria criteriosa de imóveis para quem busca comprar, vender ou alugar com segurança{{ broker.city ? ' em ' + broker.city + (broker.state ? '/' + broker.state : '') : '' }}.
                    </p>
                  }

                  <!-- Minimal Key Facts Grid -->
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200">
                    @if (broker.city) {
                      <div>
                        <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Região</p>
                        <p class="text-sm font-semibold text-[#1B2230] mt-1">
                          {{ broker.city }}{{ broker.state ? '/' + broker.state : '' }}
                        </p>
                      </div>
                    }
                    @if (broker.creci) {
                      <div>
                        <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Registro</p>
                        <p class="text-sm font-semibold text-[#1B2230] mt-1">CRECI {{ broker.creci }}</p>
                      </div>
                    }
                    <div>
                      <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Carteira</p>
                      <p class="text-sm font-semibold text-[#1B2230] mt-1">{{ totalElements() }} imóveis ativos</p>
                    </div>
                  </div>

                  @if (broker.businessHours || broker.phone) {
                    <div class="pt-4 space-y-2 text-sm text-slate-600">
                      @if (broker.phone) {
                        <div class="flex items-center gap-2.5">
                          <lucide-icon [img]="PhoneIcon" [size]="15" class="text-slate-400"></lucide-icon>
                          <span>{{ broker.phone }}</span>
                        </div>
                      }
                      @if (broker.businessHours) {
                        <div class="flex items-center gap-2.5">
                          <lucide-icon [img]="ClockIcon" [size]="15" class="text-slate-400"></lucide-icon>
                          <span>{{ broker.businessHours }}</span>
                        </div>
                      }
                    </div>
                  }

                  <div class="flex flex-wrap items-center gap-3 pt-4">
                    <button
                      type="button"
                      (click)="setTab('properties')"
                      class="px-6 py-3 rounded-lg bg-[#1B2230] hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Explorar imóveis
                    </button>
                    @if (whatsappUrl(); as wa) {
                      <a
                        [href]="wa"
                        target="_blank"
                        rel="noopener"
                        class="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 hover:border-[#1B2230] text-[#1B2230] text-xs font-semibold uppercase tracking-wider transition-colors"
                      >
                        <lucide-icon [img]="MessageCircleIcon" [size]="14"></lucide-icon>
                        <span>Conversar no WhatsApp</span>
                      </a>
                    }
                  </div>
                </div>

                <!-- Right Column: Editorial Portrait -->
                <div class="lg:col-span-5">
                  @if (broker.aboutPhotoUrl) {
                    <figure class="space-y-3">
                      <div class="aspect-[4/5] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                        <img [src]="broker.aboutPhotoUrl" [alt]="broker.name" class="w-full h-full object-cover" />
                      </div>
                      @if (broker.city || broker.creci) {
                        <figcaption class="flex items-center justify-between text-xs text-slate-400 px-1">
                          <span>{{ broker.name }}</span>
                          <span>{{ broker.creci ? 'CRECI ' + broker.creci : broker.city }}</span>
                        </figcaption>
                      }
                    </figure>
                  } @else {
                    <div class="aspect-[4/5] rounded-xl bg-[#1B2230] text-white p-10 flex flex-col justify-between border border-slate-200">
                      <div class="w-12 h-[2px]" [style.background-color]="accentColor()"></div>
                      <div class="space-y-2">
                        <p class="text-xs uppercase tracking-[0.2em] text-slate-400">
                          {{ broker.startedYear ? 'Desde ' + broker.startedYear : 'Consultoria Imobiliária' }}
                        </p>
                        <p class="text-2xl font-bold leading-snug">{{ broker.name }}</p>
                        @if (broker.creci) {
                          <p class="text-xs text-slate-400">CRECI {{ broker.creci }}</p>
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>
            </section>
          </main>
        }
      } @else if (activeTab() === 'financing') {
        <!-- FINANCING TAB (Print 1 style: Gradient Banner + 3 Benefits + Partner Banks + Steps + Simulator + Dark CTA) -->
        <div class="flex-1 animate-fade-up">
          <!-- Colored Gradient Banner -->
          <section
            class="py-14 px-4 text-center text-white"
            [style.background]="'linear-gradient(110deg, #1B2430 0%, ' + accentColor() + ' 100%)'"
          >
            <div class="max-w-3xl mx-auto space-y-2">
              <h1 class="text-3xl sm:text-4xl font-semibold">Financiamento Imobiliário</h1>
              <p class="text-sm sm:text-base text-white/90">
                Compare bancos parceiros e simule o financiamento do seu imóvel{{ portal()?.broker?.city ? ' em ' + portal()!.broker.city + (portal()!.broker.state ? ' / ' + portal()!.broker.state : '') : '' }} com {{ portal()?.broker?.name }}.
              </p>
            </div>
          </section>

          <main class="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
            <!-- 3 Benefit Cards -->
            <div class="grid sm:grid-cols-3 gap-5">
              <div class="bg-white border border-slate-200 rounded-xl p-6 text-center shadow-xs space-y-2">
                <div class="w-10 h-10 rounded-full bg-slate-100 mx-auto flex items-center justify-center" [style.color]="accentColor()">
                  <lucide-icon [img]="FileTextIcon" [size]="18"></lucide-icon>
                </div>
                <div class="text-sm font-medium text-[#1B2430]">Até <strong>35 anos</strong> para pagar</div>
              </div>
              <div class="bg-white border border-slate-200 rounded-xl p-6 text-center shadow-xs space-y-2">
                <div class="w-10 h-10 rounded-full bg-slate-100 mx-auto flex items-center justify-center" [style.color]="accentColor()">
                  <lucide-icon [img]="TrendingDownIcon" [size]="18"></lucide-icon>
                </div>
                <div class="text-sm font-medium text-[#1B2430]">Taxa de juros reduzida</div>
              </div>
              <div class="bg-white border border-slate-200 rounded-xl p-6 text-center shadow-xs space-y-2">
                <div class="w-10 h-10 rounded-full bg-slate-100 mx-auto flex items-center justify-center" [style.color]="accentColor()">
                  <lucide-icon [img]="ZapIcon" [size]="18"></lucide-icon>
                </div>
                <div class="text-sm font-medium text-[#1B2430]">Simulação rápida e gratuita</div>
              </div>
            </div>

            <!-- Partner Banks -->
            <div class="text-center space-y-5">
              <h2 class="text-xl font-medium text-[#1B2430]">Bancos Parceiros</h2>
              <div class="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                <div class="h-16 w-28 rounded-xl bg-[#005CA9] text-white font-extrabold text-sm flex items-center justify-center shadow-sm">CAIXA</div>
                <div class="h-16 w-28 rounded-xl bg-[#FFEF00] text-[#003DA5] font-extrabold text-xs text-center leading-tight flex items-center justify-center px-2 shadow-sm">BANCO DO BRASIL</div>
                <div class="h-16 w-28 rounded-xl bg-[#EC0000] text-white font-bold text-sm flex items-center justify-center shadow-sm">Santander</div>
                <div class="h-16 w-28 rounded-xl bg-[#003399] text-[#FF6600] font-extrabold text-lg flex items-center justify-center shadow-sm">Itaú</div>
                <div class="h-16 w-28 rounded-xl bg-[#CC092F] text-white font-bold text-sm flex items-center justify-center shadow-sm">Bradesco</div>
              </div>
            </div>

            <!-- How it works (3 Steps) -->
            <div class="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs space-y-6">
              <h2 class="text-base font-semibold text-[#1B2430]">Como Funciona</h2>
              <div class="grid sm:grid-cols-3 gap-6 text-center">
                <div class="space-y-2">
                  <div class="w-9 h-9 rounded-full mx-auto flex items-center justify-center text-sm font-bold text-white" [style.background-color]="accentColor()">1</div>
                  <h3 class="font-semibold text-sm text-[#1B2430]">Escolha o Imóvel</h3>
                  <p class="text-xs text-slate-500">Navegue pelo nosso catálogo e escolha o imóvel ideal.</p>
                </div>
                <div class="space-y-2">
                  <div class="w-9 h-9 rounded-full mx-auto flex items-center justify-center text-sm font-bold text-white" [style.background-color]="accentColor()">2</div>
                  <h3 class="font-semibold text-sm text-[#1B2430]">Faça a Simulação</h3>
                  <p class="text-xs text-slate-500">Simule abaixo e fale conosco para as melhores condições.</p>
                </div>
                <div class="space-y-2">
                  <div class="w-9 h-9 rounded-full mx-auto flex items-center justify-center text-sm font-bold text-white" [style.background-color]="accentColor()">3</div>
                  <h3 class="font-semibold text-sm text-[#1B2430]">Aprove e Adquira</h3>
                  <p class="text-xs text-slate-500">Após aprovação do crédito, finalize e realize seu sonho.</p>
                </div>
              </div>
            </div>

            <!-- Lopes-Style Interactive Financing Simulator -->
            <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden max-w-2xl mx-auto">
              <div class="bg-[#F6F7F9] border-b border-slate-200 px-6 py-5 text-center space-y-1">
                <h2 class="text-xl font-bold" [style.color]="accentColor()">Simulador de Financiamento</h2>
                <p class="text-xs text-slate-500">Uma forma mais inteligente de comprar seu imóvel. Simule gratuitamente.</p>
              </div>

              <div class="p-6 sm:p-8 space-y-5">
                <div class="space-y-1.5">
                  <label class="text-xs font-semibold text-slate-700">Valor do Imóvel (R$)</label>
                  <input type="number" [(ngModel)]="simPropertyValue" placeholder="Digite o valor do imóvel" class="w-full h-11 px-3.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>

                <div class="space-y-1.5">
                  <label class="text-xs font-semibold text-slate-700">Valor de Entrada (R$)</label>
                  <input type="number" [(ngModel)]="simDownPayment" placeholder="Digite o valor de entrada" class="w-full h-11 px-3.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                  <p class="text-[11px] text-slate-400">Valor mínimo recomendado é de 20% do valor do imóvel.</p>
                </div>

                <!-- Stepped Year Selector with connecting track line -->
                <div class="space-y-2.5 pt-1">
                  <div class="flex items-center justify-between">
                    <label class="text-xs font-semibold text-slate-700">Prazo do Financiamento</label>
                    <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#1B2430] text-[#CFA041]">
                      {{ simYears }} anos ({{ simYears * 12 }} meses)
                    </span>
                  </div>
                  <div class="relative flex items-center justify-between px-2 pt-2">
                    <div class="absolute left-4 right-4 top-[18px] h-[2px] bg-slate-200 -z-0"></div>
                    @for (yr of [10, 15, 20, 25, 30, 35]; track yr) {
                      <button
                        type="button"
                        (click)="simYears = yr"
                        class="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group"
                      >
                        <span
                          class="w-5 h-5 rounded-full border-2 bg-white flex items-center justify-center transition-all shadow-xs"
                          [style.border-color]="simYears === yr ? accentColor() : '#CBD5E1'"
                        >
                          @if (simYears === yr) {
                            <span class="w-2.5 h-2.5 rounded-full" [style.background-color]="accentColor()"></span>
                          }
                        </span>
                        <span class="text-xs font-semibold" [class]="simYears === yr ? 'text-[#1B2430]' : 'text-slate-400 group-hover:text-slate-600'">
                          {{ yr }}
                        </span>
                      </button>
                    }
                  </div>
                </div>

                <div class="grid sm:grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <label class="text-xs font-semibold text-slate-700">Taxa de Juros Anual (%)</label>
                    <input type="number" step="0.1" [(ngModel)]="simAnnualRate" class="w-full h-11 px-3.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="text-xs font-semibold text-slate-700">Sistema de Amortização</label>
                    <app-select [(ngModel)]="simSystem" [options]="amortizationOptions" />
                  </div>
                </div>

                <div class="grid sm:grid-cols-2 gap-4 bg-[#F6F7F9] border border-slate-200 rounded-lg p-5">
                <div>
                  <span class="text-xs uppercase tracking-wider text-slate-500">Valor Financiado</span>
                  <div class="text-2xl font-bold text-[#1B2430] mt-0.5">{{ simFinancedAmount() | currency:'BRL':'symbol':'1.0-0' }}</div>
                </div>
                <div>
                  <span class="text-xs uppercase tracking-wider text-slate-500">Parcela Mensal Estimada</span>
                  <div class="text-2xl font-bold mt-0.5" [style.color]="accentColor()">{{ simMonthlyPayment() | currency:'BRL':'symbol':'1.2-2' }}</div>
                </div>
              </div>
              </div>
            </div>

            <!-- Dark Bottom CTA Box (Print 1 style) -->
            <div class="bg-[#1B2430] text-white rounded-xl p-8 text-center space-y-4 shadow-md">
              <h2 class="text-2xl font-semibold">Pronto para começar?</h2>
              <p class="text-sm text-slate-300">Entre em contato conosco para simular seu financiamento com taxas atualizadas.</p>
              @if (whatsappSimulationUrl(); as waSim) {
                <a
                  [href]="waSim"
                  target="_blank"
                  rel="noopener"
                  class="inline-block px-6 py-3 rounded-md bg-white hover:bg-slate-100 text-[#1B2430] text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Falar com um Consultor
                </a>
              }
            </div>
          </main>
        </div>
      } @else if (activeTab() === 'contact') {
        <!-- CONTACT TAB -->
        @if (portal()?.broker; as broker) {
          <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 animate-fade-up">
            <div class="grid md:grid-cols-12 gap-8 items-start">
              <div class="md:col-span-5 bg-white border border-slate-200 border-t-4 rounded-xl p-6 shadow-xs space-y-5" [style.border-top-color]="accentColor()">
                <div class="flex items-start gap-3">
                  <div class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-white shadow-xs" [style.background-color]="accentColor()">
                    <lucide-icon [img]="MessageCircleIcon" [size]="20"></lucide-icon>
                  </div>
                  <div>
                    <h1 class="text-2xl font-semibold text-[#1B2430] leading-tight">Fale Conosco</h1>
                    <p class="text-sm text-slate-500 mt-1">Atendimento direto e personalizado com {{ broker.name }}.</p>
                  </div>
                </div>

                <div class="space-y-3.5 text-sm text-slate-700 pt-2 border-t border-slate-100">
                  @if (broker.phone) {
                    <div class="flex items-center gap-3.5">
                      <span class="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0" [style.color]="accentColor()">
                        <lucide-icon [img]="PhoneIcon" [size]="16"></lucide-icon>
                      </span>
                      <div>
                        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">WhatsApp / Telefone</div>
                        <div class="font-semibold text-[#1B2430]">{{ broker.phone }}</div>
                      </div>
                    </div>
                  }
                  @if (broker.city) {
                    <div class="flex items-center gap-3.5">
                      <span class="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0" [style.color]="accentColor()">
                        <lucide-icon [img]="MapPinIcon" [size]="16"></lucide-icon>
                      </span>
                      <div>
                        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Localização</div>
                        <div class="font-semibold text-[#1B2430]">{{ broker.city }}{{ broker.state ? ' / ' + broker.state : '' }}</div>
                      </div>
                    </div>
                  }
                  @if (broker.businessHours) {
                    <div class="flex items-center gap-3.5">
                      <span class="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0" [style.color]="accentColor()">
                        <lucide-icon [img]="ClockIcon" [size]="16"></lucide-icon>
                      </span>
                      <div>
                        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Horário de Atendimento</div>
                        <div class="font-semibold text-[#1B2430]">{{ broker.businessHours }}</div>
                      </div>
                    </div>
                  }
                  @if (broker.creci) {
                    <div class="flex items-center gap-3.5">
                      <span class="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0" [style.color]="accentColor()">
                        <lucide-icon [img]="AwardIcon" [size]="16"></lucide-icon>
                      </span>
                      <div>
                        <div class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Registro Profissional</div>
                        <div class="font-semibold text-[#1B2430]">CRECI {{ broker.creci }}</div>
                      </div>
                    </div>
                  }
                </div>
              </div>

              <div class="md:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs space-y-5">
                <div>
                  <h2 class="text-lg font-semibold text-[#1B2430]">Envie uma mensagem</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Preencha os dados abaixo para iniciar a conversa direto no WhatsApp.</p>
                </div>

                <div class="space-y-2">
                  <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">Assunto rápido (opcional)</span>
                  <div class="flex flex-wrap gap-2">
                    @for (topic of contactTopics; track topic) {
                      <button
                        type="button"
                        (click)="selectContactTopic(topic)"
                        class="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
                        [class]="contactMessage.includes(topic)
                          ? 'bg-[#1B2430] text-white border-[#1B2430]'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400'"
                      >
                        {{ topic }}
                      </button>
                    }
                  </div>
                </div>

                <div class="space-y-4">
                  <div>
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-600">Seu nome</label>
                    <input
                      [(ngModel)]="contactName"
                      placeholder="Como podemos te chamar?"
                      class="w-full h-11 px-3.5 mt-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041] focus:ring-2 focus:ring-[#CFA041]/15 transition-all"
                    />
                  </div>
                  <div>
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-600">Mensagem</label>
                    <textarea
                      [(ngModel)]="contactMessage"
                      rows="4"
                      placeholder="Conte o tipo de imóvel que procura, bairro de preferência ou sua dúvida..."
                      class="w-full p-3.5 mt-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041] focus:ring-2 focus:ring-[#CFA041]/15 transition-all"
                    ></textarea>
                  </div>
                  <button
                    type="button"
                    (click)="sendContactWhatsapp()"
                    class="w-full py-3.5 rounded-lg bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-2 shadow-xs"
                  >
                    <lucide-icon [img]="SendIcon" [size]="15"></lucide-icon>
                    <span>Enviar mensagem no WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          </main>
        }
      } @else {
        <!-- PROPERTIES TAB (Home or Full Catalog) -->
        @if (!catalogFullMode()) {
        <!-- Editorial Real Estate Hero -->
        <section
          class="relative min-h-[460px] sm:min-h-[520px] flex items-end bg-cover bg-center bg-[#1B2230]"
          [style.background-image]="'url(' + heroBannerUrl() + ')'"
        >
          <div class="absolute inset-0 bg-gradient-to-t from-[#1B2230]/90 via-[#1B2230]/45 to-[#1B2230]/25"></div>

          <div class="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-20 pb-12 sm:pb-14 space-y-7">
            <div class="max-w-2xl space-y-3 text-white">
              @if (portal()?.broker?.city || portal()?.broker?.creci) {
                <p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/75">
                  {{ portal()?.broker?.city ? portal()!.broker.city + (portal()!.broker.state ? ' · ' + portal()!.broker.state : '') : '' }}
                  {{ portal()?.broker?.city && portal()?.broker?.creci ? '  |  ' : '' }}
                  {{ portal()?.broker?.creci ? 'CRECI ' + portal()!.broker.creci : '' }}
                </p>
              }
              <h1 class="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1]">
                {{ portal()?.broker?.city ? 'Imóveis em ' + portal()!.broker.city : 'Encontre o seu próximo imóvel' }}
              </h1>
              <p class="text-sm sm:text-base text-white/80 max-w-xl">
                Casas, apartamentos, terrenos e imóveis comerciais com atendimento direto de {{ portal()?.broker?.name }}.
              </p>
            </div>

            <!-- Unified Tabbed Search Bar (Real Estate Portal Style) -->
            <div class="max-w-5xl">
              <div class="inline-flex bg-[#1B2230]/75 backdrop-blur-sm rounded-t-xl p-1 gap-1 border border-b-0 border-white/15">
                <button
                  type="button"
                  (click)="setPurpose('')"
                  class="px-5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  [class]="purpose === '' ? 'bg-white text-[#1B2230] shadow-xs' : 'text-white/85 hover:text-white'"
                >
                  Todos
                </button>
                <button
                  type="button"
                  (click)="setPurpose('SALE')"
                  class="px-5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  [class]="purpose === 'SALE' ? 'bg-white text-[#1B2230] shadow-xs' : 'text-white/85 hover:text-white'"
                >
                  Comprar
                </button>
                <button
                  type="button"
                  (click)="setPurpose('RENT')"
                  class="px-5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  [class]="purpose === 'RENT' ? 'bg-white text-[#1B2230] shadow-xs' : 'text-white/85 hover:text-white'"
                >
                  Alugar
                </button>
              </div>

              <form
                (ngSubmit)="loadPortal()"
                class="bg-white rounded-b-xl rounded-tr-xl shadow-2xl p-3 sm:p-4 text-left border border-slate-200/80"
              >
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
                  <div class="lg:col-span-3">
                    <app-select [(ngModel)]="type" name="type" [options]="typeOptions" placeholder="Tipo do imóvel" />
                  </div>
                  <div class="lg:col-span-3">
                    <input
                      type="text"
                      [(ngModel)]="neighborhoodFilter"
                      name="neighborhoodFilter"
                      placeholder="Bairro..."
                      class="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#1B2230] focus:outline-none text-sm text-slate-800 transition-colors"
                    />
                  </div>
                  <div class="lg:col-span-3">
                    <input
                      type="text"
                      [(ngModel)]="search"
                      name="search"
                      placeholder="Código, título ou cidade..."
                      class="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#1B2230] focus:outline-none text-sm text-slate-800 transition-colors"
                    />
                  </div>
                  <div class="lg:col-span-3 flex gap-2">
                    <input
                      type="number"
                      [(ngModel)]="maxPrice"
                      name="maxPrice"
                      placeholder="Valor máx."
                      class="w-1/2 h-11 px-3 rounded-lg border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#1B2230] focus:outline-none text-sm text-slate-800 transition-colors"
                    />
                    <button
                      type="submit"
                      class="w-1/2 h-11 rounded-lg text-white text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                      [style.background-color]="accentColor()"
                    >
                      Buscar
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>

        <!-- Category Cards (Clean Architectural Gallery) -->
        <section class="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-12 pb-2">
          <div class="flex items-end justify-between gap-4 mb-6">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Categorias</p>
              <h2 class="text-xl sm:text-2xl font-bold text-[#1B2230] mt-0.5">Explorar por tipo de imóvel</h2>
            </div>
            <button
              type="button"
              (click)="openFullCatalog()"
              class="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#1B2230] transition-colors cursor-pointer"
            >
              <span>Ver catálogo completo</span>
              <lucide-icon [img]="ArrowUpRightIcon" [size]="14"></lucide-icon>
            </button>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            @for (cat of categoryCards; track cat.type) {
              <button
                type="button"
                (click)="filterByCategory(cat.type)"
                class="group relative aspect-[4/3] rounded-xl overflow-hidden text-left cursor-pointer border-2 transition-all duration-300 bg-slate-900"
                [style.border-color]="type === cat.type ? accentColor() : 'transparent'"
              >
                <img
                  [src]="categoryImage(cat)"
                  [alt]="cat.label"
                  class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"></div>

                <div class="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white flex items-end justify-between gap-2">
                  <div>
                    <h3 class="font-semibold text-base sm:text-lg leading-tight">{{ cat.label }}</h3>
                    <p class="text-xs text-white/75 mt-0.5">{{ formatCategoryCount(cat.type) }}</p>
                  </div>
                  <span class="w-8 h-8 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center text-white group-hover:bg-white group-hover:text-[#1B2230] transition-colors shrink-0">
                    <lucide-icon [img]="ArrowUpRightIcon" [size]="15"></lucide-icon>
                  </span>
                </div>
              </button>
            }
          </div>
        </section>
        }

        <!-- Catalog + View Switcher -->
        <main id="catalogo" class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 class="text-xl sm:text-2xl font-semibold text-[#1B2430]">Todos os Imóveis</h2>
              <p class="text-xs text-slate-500 mt-0.5">{{ visibleProperties().length }} imóvel(is) encontrado(s)</p>
            </div>

            <div class="grid grid-cols-2 sm:inline-flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1 shadow-xs w-full sm:w-auto">
              <button
                type="button"
                (click)="showAdvancedFilters.set(!showAdvancedFilters())"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                [class]="showAdvancedFilters() || activeAdvancedFilterCount() > 0 ? 'bg-[#1B2430] text-white' : 'text-slate-600 hover:bg-slate-100'"
              >
                <lucide-icon [img]="SlidersIcon" [size]="14"></lucide-icon>
                <span>Filtros</span>
                @if (activeAdvancedFilterCount() > 0) {
                  <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none bg-[#CFA041] text-white">
                    {{ activeAdvancedFilterCount() }}
                  </span>
                }
              </button>
              <button
                type="button"
                (click)="setViewMode('grid')"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                [style.background-color]="viewMode() === 'grid' ? accentColor() : 'transparent'"
                [class]="viewMode() === 'grid' ? 'text-white' : 'text-slate-600 hover:bg-slate-100'"
              >
                <lucide-icon [img]="LayoutGridIcon" [size]="14"></lucide-icon>
                <span>Grade</span>
              </button>
              <button
                type="button"
                (click)="setViewMode('list')"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                [style.background-color]="viewMode() === 'list' ? accentColor() : 'transparent'"
                [class]="viewMode() === 'list' ? 'text-white' : 'text-slate-600 hover:bg-slate-100'"
              >
                <lucide-icon [img]="ListViewIcon" [size]="14"></lucide-icon>
                <span>Lista</span>
              </button>
              <button
                type="button"
                (click)="setViewMode('map')"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                [style.background-color]="viewMode() === 'map' ? accentColor() : 'transparent'"
                [class]="viewMode() === 'map' ? 'text-white' : 'text-slate-600 hover:bg-slate-100'"
              >
                <lucide-icon [img]="MapViewIcon" [size]="14"></lucide-icon>
                <span>Mapa / Satélite</span>
              </button>
            </div>
          </div>

          <!-- Advanced Filters Lateral Drawer (100% viewport height) -->
          @if (showAdvancedFilters()) {
            <div class="fixed inset-0 z-[1200] flex justify-end" (click)="showAdvancedFilters.set(false)">
              <aside
                class="bg-white w-full max-w-md h-[100dvh] flex flex-col shadow-2xl border-l border-slate-200"
                (click)="$event.stopPropagation()"
              >
                <div class="px-5 py-4 bg-[#1B2430] text-white flex items-center justify-between shrink-0">
                  <div class="flex items-center gap-2">
                    <lucide-icon [img]="SlidersIcon" [size]="16" class="text-[#CFA041]" />
                    <h3 class="text-sm font-semibold uppercase tracking-wider">Filtros Avançados</h3>
                  </div>
                  <button
                    type="button"
                    (click)="showAdvancedFilters.set(false)"
                    class="p-1.5 rounded-sm text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <lucide-icon [img]="XIcon" [size]="18" />
                  </button>
                </div>

                <div class="flex-1 overflow-y-auto p-5 space-y-5 text-slate-800">
                  <div class="space-y-2">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Finalidade</label>
                    <div class="grid grid-cols-3 gap-2">
                      <button type="button" (click)="setPurpose('')" class="h-10 rounded-md text-xs font-semibold border transition-colors cursor-pointer" [class]="purpose === '' ? 'bg-[#1B2430] text-white border-[#1B2430]' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'">Todos</button>
                      <button type="button" (click)="setPurpose('SALE')" class="h-10 rounded-md text-xs font-semibold border transition-colors cursor-pointer" [class]="purpose === 'SALE' ? 'bg-[#1B2430] text-white border-[#1B2430]' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'">Comprar</button>
                      <button type="button" (click)="setPurpose('RENT')" class="h-10 rounded-md text-xs font-semibold border transition-colors cursor-pointer" [class]="purpose === 'RENT' ? 'bg-[#1B2430] text-white border-[#1B2430]' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'">Alugar</button>
                    </div>
                  </div>

                  <div class="space-y-2">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Tipo de Imóvel</label>
                    <div class="flex flex-wrap gap-2">
                      @for (opt of drawerTypeOptions; track opt.value) {
                        <button
                          type="button"
                          (click)="selectDrawerType(opt.value)"
                          class="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
                          [class]="type === opt.value ? 'bg-[#1B2430] text-white border-[#1B2430]' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'"
                        >
                          {{ opt.label }}
                        </button>
                      }
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Bairro</label>
                    <app-select [ngModel]="neighborhoodSig()" (ngModelChange)="neighborhoodSig.set($event)" [options]="neighborhoodOptions()" placeholder="Todos os bairros" />
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Faixa de Preço (R$)</label>
                    <div class="grid grid-cols-2 gap-2.5">
                      <input type="number" [ngModel]="minPriceSig()" (ngModelChange)="minPriceSig.set($event ? +$event : null)" placeholder="Mínimo" class="w-full h-10 px-3 rounded-md border border-slate-300 text-xs focus:outline-none focus:border-[#CFA041]" />
                      <input type="number" [ngModel]="maxPriceSig()" (ngModelChange)="maxPriceSig.set($event ? +$event : null)" placeholder="Máximo" class="w-full h-10 px-3 rounded-md border border-slate-300 text-xs focus:outline-none focus:border-[#CFA041]" />
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Quartos</label>
                    <div class="grid grid-cols-4 gap-2">
                      @for (q of [1, 2, 3, 4]; track q) {
                        <button type="button" (click)="minBedroomsSig.set(minBedroomsSig() === q ? null : q)" class="h-10 rounded-md text-xs font-semibold border cursor-pointer transition-colors" [class]="minBedroomsSig() === q ? 'bg-[#1B2430] text-white border-[#1B2430]' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'">{{ q }}+</button>
                      }
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Banheiros</label>
                    <div class="grid grid-cols-4 gap-2">
                      @for (b of [1, 2, 3, 4]; track b) {
                        <button type="button" (click)="minBathroomsSig.set(minBathroomsSig() === b ? null : b)" class="h-10 rounded-md text-xs font-semibold border cursor-pointer transition-colors" [class]="minBathroomsSig() === b ? 'bg-[#1B2430] text-white border-[#1B2430]' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'">{{ b }}+</button>
                      }
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Vagas de Garagem</label>
                    <div class="grid grid-cols-3 gap-2">
                      @for (v of [1, 2, 3]; track v) {
                        <button type="button" (click)="minParkingSig.set(minParkingSig() === v ? null : v)" class="h-10 rounded-md text-xs font-semibold border cursor-pointer transition-colors" [class]="minParkingSig() === v ? 'bg-[#1B2430] text-white border-[#1B2430]' : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'">{{ v }}+</button>
                      }
                    </div>
                  </div>

                  <div class="space-y-1.5">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Área mínima (m²)</label>
                    <input type="number" [ngModel]="minAreaSig()" (ngModelChange)="minAreaSig.set($event ? +$event : null)" placeholder="Ex: 100" class="w-full h-10 px-3 rounded-md border border-slate-300 text-xs focus:outline-none focus:border-[#CFA041]" />
                  </div>

                  <div class="space-y-2">
                    <label class="text-xs font-semibold uppercase tracking-wider text-slate-500">Diferenciais &amp; Lazer</label>
                    <div class="flex flex-wrap gap-2">
                      @for (chip of featureChips; track chip) {
                        <button
                          type="button"
                          (click)="toggleFeatureChip(chip)"
                          class="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
                          [class]="selectedKeywordsSig().includes(chip) ? 'bg-[#CFA041] text-white border-[#CFA041]' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'"
                        >
                          {{ chip }}
                        </button>
                      }
                    </div>
                  </div>
                </div>

                <div class="px-5 py-4 border-t border-slate-200 bg-slate-50 flex items-center gap-3 shrink-0">
                  <button type="button" (click)="clearAdvancedFilters()" class="px-4 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">Limpar</button>
                  <button type="button" (click)="showAdvancedFilters.set(false)" class="flex-1 py-2.5 rounded-md text-white text-xs font-semibold uppercase tracking-wider cursor-pointer hover:opacity-95" [style.background-color]="accentColor()">
                    Ver {{ visibleProperties().length }} imóvel(is)
                  </button>
                </div>
              </aside>
            </div>
          }

          @if (loading()) {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (n of [1, 2, 3, 4, 5, 6]; track n) {
                <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs animate-pulse">
                  <div class="h-56 bg-slate-200"></div>
                  <div class="p-4 space-y-3">
                    <div class="flex items-center justify-between gap-2">
                      <div class="h-3 w-20 bg-slate-200 rounded"></div>
                      <div class="h-4 w-24 bg-slate-200 rounded"></div>
                    </div>
                    <div class="h-4 w-4/5 bg-slate-200 rounded"></div>
                    <div class="h-3 w-3/5 bg-slate-100 rounded"></div>
                    <div class="pt-3 border-t border-slate-100 flex items-center gap-3">
                      <div class="h-3 w-12 bg-slate-200 rounded"></div>
                      <div class="h-3 w-12 bg-slate-200 rounded"></div>
                      <div class="h-3 w-14 bg-slate-200 rounded"></div>
                    </div>
                  </div>
                </div>
              }
            </div>
          } @else if (visibleProperties().length === 0) {
            <div class="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
              Nenhum imóvel disponível com os filtros selecionados.
            </div>
          } @else if (viewMode() === 'map') {
            <!-- MAP + SPLIT LIST VIEW -->
            <div class="grid lg:grid-cols-12 gap-5 items-start">
              <div class="lg:col-span-5 space-y-3 max-h-[600px] overflow-y-auto pr-1">
                @for (item of visibleProperties(); track item.id) {
                  <div
                    (click)="focusPropertyOnMap(item)"
                    class="bg-white border border-slate-200 hover:border-[#CFA041] rounded-xl p-3 flex gap-3 items-center shadow-xs transition-all cursor-pointer"
                  >
                    <div class="w-24 h-20 shrink-0 rounded-lg bg-slate-100 overflow-hidden relative">
                      @if (item.coverPhotoUrl) {
                        <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover" />
                      }
                      <span class="absolute top-1 left-1 px-1.5 py-0.5 rounded-sm bg-[#1B2430]/90 text-white text-[10px] font-semibold">
                        {{ purposeLabels[item.purpose] }}
                      </span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <span class="text-[11px] font-semibold uppercase" [style.color]="accentColor()">
                        {{ typeLabels[item.type] }} • {{ item.code }}
                      </span>
                      <h3 class="font-semibold text-sm text-[#1B2430] truncate">{{ item.title }}</h3>
                      <p class="text-xs text-slate-500 truncate">
                        {{ item.neighborhood ? item.neighborhood + ', ' : '' }}{{ item.city }}/{{ item.state }}
                      </p>
                      <div class="flex items-center justify-between mt-1.5">
                        <span class="text-sm font-bold text-[#1B2430]">
                          @if (item.salePrice) { {{ item.salePrice | currency:'BRL':'symbol':'1.0-0' }} }
                          @else if (item.rentPrice) { {{ item.rentPrice | currency:'BRL':'symbol':'1.0-0' }}/mês }
                        </span>
                        <a [routerLink]="['/p', item.id]" (click)="$event.stopPropagation()" class="text-[11px] font-semibold uppercase underline" [style.color]="accentColor()">
                          Detalhes →
                        </a>
                      </div>
                    </div>
                  </div>
                }
              </div>

              <div class="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm relative z-0 isolate">
                <div class="absolute top-3 right-3 z-[400] inline-flex bg-white border border-slate-300 rounded-md shadow-md overflow-hidden">
                  <button
                    type="button"
                    (click)="setMapLayer('streets')"
                    class="px-3 py-1.5 text-xs font-semibold uppercase cursor-pointer transition-colors"
                    [style.background-color]="mapLayer() === 'streets' ? accentColor() : '#FFFFFF'"
                    [class]="mapLayer() === 'streets' ? 'text-white' : 'text-slate-700 hover:bg-slate-50'"
                  >
                    Mapa
                  </button>
                  <button
                    type="button"
                    (click)="setMapLayer('satellite')"
                    class="px-3 py-1.5 text-xs font-semibold uppercase cursor-pointer transition-colors"
                    [style.background-color]="mapLayer() === 'satellite' ? accentColor() : '#FFFFFF'"
                    [class]="mapLayer() === 'satellite' ? 'text-white' : 'text-slate-700 hover:bg-slate-50'"
                  >
                    Satélite
                  </button>
                </div>
                <div id="portal-leaflet-map" class="w-full h-[540px] sm:h-[600px]"></div>
              </div>
            </div>
          } @else if (viewMode() === 'list') {
            <!-- LIST VIEW -->
            <div class="space-y-4">
              @for (item of paginatedProperties(); track item.id) {
                <a
                  [routerLink]="['/p', item.id]"
                  class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row sm:h-44"
                >
                  <div class="sm:w-64 h-48 sm:h-full shrink-0 bg-slate-200 relative overflow-hidden">
                    @if (item.coverPhotoUrl) {
                      <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover" />
                    }
                    <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#1B2430] text-xs font-semibold shadow-sm">
                      {{ purposeLabels[item.purpose] }}
                    </span>
                  </div>
                  <div class="p-4 sm:p-5 flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <span class="text-xs text-slate-500">{{ typeLabels[item.type] }} · Ref. {{ item.code }}</span>
                      <h3 class="text-base sm:text-lg font-semibold text-[#1B2430] mt-0.5 truncate">{{ item.title }}</h3>
                      <div class="text-xl sm:text-2xl font-bold text-[#1B2430] mt-1">
                        @if (item.salePrice) { {{ item.salePrice | currency:'BRL':'symbol':'1.0-0' }} }
                        @if (item.rentPrice) { <span class="text-sm sm:text-base font-medium text-slate-600 ml-1">{{ item.rentPrice | currency:'BRL':'symbol':'1.0-0' }} aluguel</span> }
                      </div>
                    </div>
                    <div class="pt-2.5 mt-2 border-t border-slate-100 space-y-0.5">
                      <div class="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                        {{ specsLine(item) }}
                      </div>
                      <p class="text-xs text-slate-500 truncate">
                        {{ item.neighborhood ? item.neighborhood + ' · ' : '' }}{{ item.city }}, {{ item.state }}
                      </p>
                    </div>
                  </div>
                </a>
              }
            </div>
          } @else {
            <!-- QUINTOANDAR-STYLE CLEAN MODERN CARDS -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              @for (item of paginatedProperties(); track item.id; let idx = $index) {
                <article
                  class="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col animate-fade-up"
                  [style.animation-delay]="(idx * 60) + 'ms'"
                >
                  <!-- Clean Rounded Photo Container -->
                  <a [routerLink]="['/p', item.id]" class="relative block h-60 bg-slate-100 overflow-hidden">
                    @if (item.coverPhotoUrl) {
                      <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    } @else {
                      <div class="w-full h-full flex items-center justify-center text-slate-400 text-xs">Sem foto</div>
                    }
                    <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#1B2430] text-[11px] font-semibold shadow-sm">
                      {{ purposeLabels[item.purpose] }}
                    </span>
                    <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#1B2430]/80 text-white text-[10px] font-semibold">
                      {{ item.code }}
                    </span>
                  </a>

                  <!-- Clean QuintoAndar-inspired Details -->
                  <div class="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div class="space-y-1.5">
                      <a [routerLink]="['/p', item.id]" class="block text-xs text-slate-500 line-clamp-1 hover:text-[#1B2430]">
                        {{ item.title }}
                      </a>

                      <div class="flex items-start justify-between gap-2">
                        <div>
                          @if (item.salePrice) {
                            <div class="text-xl font-bold text-[#1B2430] tracking-tight">
                              {{ item.salePrice | currency:'BRL':'symbol':'1.0-0' }}
                              <span class="text-xs font-medium text-slate-500">venda</span>
                            </div>
                          }
                          @if (item.rentPrice) {
                            <div [class]="item.salePrice ? 'text-sm font-medium text-slate-500' : 'text-xl font-bold text-[#1B2430] tracking-tight'">
                              {{ item.rentPrice | currency:'BRL':'symbol':'1.0-0' }}
                              <span class="text-xs font-medium text-slate-500">aluguel</span>
                            </div>
                          }
                        </div>

                        <button
                          type="button"
                          (click)="toggleFavorite(item.id)"
                          [title]="isFavorite(item.id) ? 'Remover dos favoritos' : 'Salvar nos favoritos'"
                          class="h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        >
                          <svg
                            class="w-5 h-5 transition-colors"
                            [attr.fill]="isFavorite(item.id) ? '#EF4444' : 'none'"
                            [attr.stroke]="isFavorite(item.id) ? '#EF4444' : '#475569'"
                            stroke-width="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path stroke-linecap="round" stroke-linejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                          </svg>
                        </button>
                      </div>
                    </div>

                    <a [routerLink]="['/p', item.id]" class="block pt-2 border-t border-slate-100 space-y-1">
                      @if (specsLine(item)) {
                        <div class="text-sm font-semibold text-[#1B2430]">{{ specsLine(item) }}</div>
                      }
                      <p class="text-xs text-slate-500 truncate">
                        {{ item.neighborhood ? item.neighborhood + ' · ' : '' }}{{ item.city }}, {{ item.state }}
                      </p>
                    </a>

                    <a
                      [routerLink]="['/p', item.id]"
                      class="w-full py-2.5 rounded-lg text-center text-xs font-semibold text-white transition-opacity hover:opacity-90 block"
                      [style.background-color]="accentColor()"
                    >
                      Falar com o corretor
                    </a>
                  </div>
                </article>
              }
            </div>
          }
          <div class="mt-4 flex items-center justify-between flex-wrap gap-3">
            @if (catalogFullMode()) {
              <button
                type="button"
                (click)="exitFullCatalog()"
                class="text-xs font-semibold text-slate-600 hover:text-[#1B2430] underline underline-offset-4 cursor-pointer"
              >
                ← Voltar para a página inicial
              </button>
            } @else {
              <span></span>
              <button
                type="button"
                (click)="openFullCatalog()"
                class="text-sm font-semibold text-[#1B2430] hover:text-[#CFA041] underline underline-offset-4 cursor-pointer"
              >
                Ver todos os imóveis ({{ visibleProperties().length }}) →
              </button>
            }
          </div>

          @if (catalogFullMode() && totalCatalogPages() > 1) {
            <div class="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                [disabled]="currentPage() <= 1"
                (click)="goToPage(currentPage() - 1)"
                class="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#1B2430] disabled:opacity-40 text-xs font-semibold text-[#1B2430] cursor-pointer"
              >
                ← Anterior
              </button>
              <span class="text-xs font-semibold text-slate-600">
                Página {{ currentPage() }} de {{ totalCatalogPages() }}
              </span>
              <button
                type="button"
                [disabled]="currentPage() >= totalCatalogPages()"
                (click)="goToPage(currentPage() + 1)"
                class="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#1B2430] disabled:opacity-40 text-xs font-semibold text-[#1B2430] cursor-pointer"
              >
                Próxima →
              </button>
            </div>
          }
        </main>
      }

      <!-- Rich Broker Footer (houses phone, city, hours & CRECI cleanly!) -->
      <footer class="bg-[#1B2430] text-slate-300 border-t-4" [style.border-top-color]="accentColor()">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          @if (portal()?.broker; as broker) {
            <div class="grid sm:grid-cols-3 gap-8 pb-8 border-b border-white/10 text-sm">
              <div class="space-y-2.5">
                <div class="font-bold text-white text-base">{{ broker.name }}</div>
                @if (broker.creci) {
                  <div class="flex items-center gap-2 text-xs text-slate-400">
                    <lucide-icon [img]="AwardIcon" [size]="14" class="shrink-0" [style.color]="accentColor()"></lucide-icon>
                    <span>CRECI {{ broker.creci }}</span>
                  </div>
                }
                @if (broker.city) {
                  <div class="flex items-center gap-2 text-xs text-slate-400">
                    <lucide-icon [img]="MapPinIcon" [size]="14" class="shrink-0" [style.color]="accentColor()"></lucide-icon>
                    <span>{{ broker.city }}{{ broker.state ? ' / ' + broker.state : '' }}</span>
                  </div>
                }
              </div>

              <div class="space-y-2.5">
                <div class="text-xs font-bold uppercase tracking-widest" [style.color]="accentColor()">Atendimento</div>
                @if (broker.phone) {
                  <div class="flex items-center gap-2 text-xs text-slate-300">
                    <lucide-icon [img]="PhoneIcon" [size]="14" class="shrink-0" [style.color]="accentColor()"></lucide-icon>
                    <span>{{ broker.phone }}</span>
                  </div>
                }
                @if (broker.businessHours) {
                  <div class="flex items-start gap-2 text-xs text-slate-400">
                    <lucide-icon [img]="ClockIcon" [size]="14" class="shrink-0 mt-0.5" [style.color]="accentColor()"></lucide-icon>
                    <span>{{ broker.businessHours }}</span>
                  </div>
                }
                @if (socialLinks().length > 0) {
                  <div class="flex flex-wrap gap-2 pt-2">
                    @for (soc of socialLinks(); track soc.key) {
                      <a
                        [href]="soc.url"
                        target="_blank"
                        rel="noopener"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-medium transition-colors"
                      >
                        <lucide-icon [img]="socialIcon(soc.key)" [size]="13" class="shrink-0"></lucide-icon>
                        <span>{{ soc.label }}</span>
                      </a>
                    }
                  </div>
                }
              </div>

              <div class="space-y-2">
                <div class="text-xs font-bold uppercase tracking-widest" [style.color]="accentColor()">Navegação</div>
                <div class="flex flex-wrap gap-4 text-xs text-slate-400">
                  <button type="button" (click)="setTab('properties')" class="hover:text-white cursor-pointer">Imóveis</button>
                  <button type="button" (click)="setTab('about')" class="hover:text-white cursor-pointer">Sobre</button>
                  <button type="button" (click)="setTab('financing')" class="hover:text-white cursor-pointer">Financiamento</button>
                  <button type="button" (click)="setTab('contact')" class="hover:text-white cursor-pointer">Contato</button>
                </div>
              </div>
            </div>
          }
          <div class="pt-5 text-center text-xs text-slate-500">
            © 2026 {{ portal()?.broker?.name || 'Kaza' }} • Portal Imobiliário
          </div>
        </div>
      </footer>

      <!-- Floating WhatsApp Widget with Automatic CRM Lead Capture -->
      @if (portalAttendants().length > 0) {
        <div class="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
          @if (waWidgetOpen()) {
            <div class="w-[330px] sm:w-[360px] bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden animate-fade-up">
              <div class="px-4 py-3.5 bg-[#075E54] text-white flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    <lucide-icon [img]="MessageCircleIcon" [size]="18" />
                  </div>
                  <div class="min-w-0">
                    <div class="text-sm font-semibold leading-tight truncate">Atendimento WhatsApp</div>
                    <div class="text-[11px] text-emerald-100 truncate">Resposta rápida com nossa equipe</div>
                  </div>
                </div>
                <button
                  type="button"
                  (click)="waWidgetOpen.set(false)"
                  class="p-1 rounded-full hover:bg-white/15 text-white/80 hover:text-white cursor-pointer"
                >
                  <lucide-icon [img]="XIcon" [size]="16" />
                </button>
              </div>

              <form (ngSubmit)="submitWaWidget()" class="p-4 space-y-3 text-slate-800">
                @if (portalAttendants().length > 1) {
                  <div class="space-y-1">
                    <label class="text-[11px] font-semibold uppercase text-slate-500">Escolha o setor / atendente</label>
                    <div class="grid grid-cols-1 gap-1.5 max-h-32 overflow-y-auto">
                      @for (att of portalAttendants(); track att.id) {
                        <button
                          type="button"
                          (click)="selectedAttendantId.set(att.id)"
                          class="text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer flex items-center justify-between"
                          [class]="activeAttendant()?.id === att.id
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold'
                            : 'border-slate-200 hover:border-slate-300 text-slate-700'"
                        >
                          <span class="truncate">{{ att.name }} · <span class="text-slate-500 font-normal">{{ att.sector }}</span></span>
                          @if (att.primary) {
                            <span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold shrink-0 ml-2">Principal</span>
                          }
                        </button>
                      }
                    </div>
                  </div>
                }

                <div class="space-y-1">
                  <input
                    type="text"
                    [(ngModel)]="waLeadName"
                    name="waLeadName"
                    required
                    placeholder="Seu nome *"
                    class="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div class="space-y-1">
                  <input
                    type="tel"
                    [(ngModel)]="waLeadPhone"
                    name="waLeadPhone"
                    required
                    placeholder="Seu WhatsApp / Telefone *"
                    class="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div class="space-y-1">
                  <input
                    type="email"
                    [(ngModel)]="waLeadEmail"
                    name="waLeadEmail"
                    placeholder="E-mail (opcional)"
                    class="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div class="space-y-1">
                  <textarea
                    [(ngModel)]="waLeadMessage"
                    name="waLeadMessage"
                    rows="2"
                    placeholder="Como podemos ajudar? (opcional)"
                    class="w-full p-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-600"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  [disabled]="waWidgetSending() || !waLeadName.trim() || !waLeadPhone.trim()"
                  class="w-full py-2.5 rounded-lg bg-[#25D366] hover:bg-[#1fb858] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <lucide-icon [img]="SendIcon" [size]="14" />
                  <span>{{ waWidgetSending() ? 'Abrindo WhatsApp...' : 'Iniciar conversa no WhatsApp' }}</span>
                </button>
              </form>
            </div>
          }

          <button
            type="button"
            (click)="waWidgetOpen.set(!waWidgetOpen())"
            aria-label="Falar no WhatsApp"
            class="h-14 px-4 rounded-full bg-[#25D366] hover:bg-[#1fb858] text-white shadow-xl hover:scale-105 transition-all flex items-center gap-2 cursor-pointer"
          >
            <lucide-icon [img]="waWidgetOpen() ? XIcon : MessageCircleIcon" [size]="22" />
            @if (!waWidgetOpen()) {
              <span class="hidden sm:inline text-xs font-bold uppercase tracking-wider pr-1">WhatsApp</span>
            }
          </button>
        </div>
      }
    </div>
  `,
})
export class PublicPortalComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);
  private readonly leadService = inject(LeadService);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private trackingInjected = false;

  readonly XIcon = X;

  readonly PhoneIcon = Phone;
  readonly ClockIcon = Clock;
  readonly MapPinIcon = MapPin;
  readonly AwardIcon = Award;
  readonly MessageCircleIcon = MessageCircle;
  readonly SendIcon = Send;
  readonly ArrowUpRightIcon = ArrowUpRight;
  readonly CalendarIcon = Calendar;
  readonly FileTextIcon = FileText;
  readonly TrendingDownIcon = TrendingDown;
  readonly ZapIcon = Zap;
  readonly LayoutGridIcon = LayoutGrid;
  readonly ListViewIcon = ListIcon;
  readonly MapViewIcon = MapIcon;
  readonly SlidersIcon = SlidersHorizontal;

  readonly showAdvancedFilters = signal(false);
  readonly neighborhoodSig = signal('');
  readonly minPriceSig = signal<number | null>(null);
  readonly maxPriceSig = signal<number | null>(null);
  readonly minBedroomsSig = signal<number | null>(null);
  readonly minBathroomsSig = signal<number | null>(null);
  readonly minParkingSig = signal<number | null>(null);
  readonly minAreaSig = signal<number | null>(null);
  readonly selectedKeywordsSig = signal<string[]>([]);

  readonly featureChips = ['Piscina', 'Churrasqueira', 'Mobiliado', 'Condomínio', 'Suíte', 'Gourmet', 'Escritório'];
  readonly drawerTypeOptions: { value: PropertyType | ''; label: string }[] = [
    { value: '', label: 'Todos' },
    { value: 'HOUSE', label: 'Casa' },
    { value: 'CONDO_HOUSE', label: 'Casa em Condomínio' },
    { value: 'APARTMENT', label: 'Apartamento' },
    { value: 'LAND', label: 'Terreno' },
    { value: 'COMMERCIAL', label: 'Comercial / Prédio' },
    { value: 'FARM', label: 'Chácara / Sítio' },
  ];

  selectDrawerType(t: PropertyType | ''): void {
    this.type = this.type === t ? '' : t;
    this.loadPortal();
  }

  toggleFeatureChip(chip: string): void {
    this.selectedKeywordsSig.update((list) =>
      list.includes(chip) ? list.filter((c) => c !== chip) : [...list, chip],
    );
  }

  readonly availableNeighborhoods = computed(() => {
    const set = new Set<string>();
    for (const p of this.properties()) {
      if (p.neighborhood?.trim()) set.add(p.neighborhood.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  readonly activeAdvancedFilterCount = computed(() => {
    let count = 0;
    if (this.neighborhoodSig()) count++;
    if (this.minPriceSig() != null) count++;
    if (this.maxPriceSig() != null) count++;
    if (this.minBedroomsSig() != null) count++;
    if (this.minBathroomsSig() != null) count++;
    if (this.minParkingSig() != null) count++;
    if (this.minAreaSig() != null) count++;
    count += this.selectedKeywordsSig().length;
    return count;
  });

  clearAdvancedFilters(): void {
    this.neighborhoodSig.set('');
    this.minPriceSig.set(null);
    this.maxPriceSig.set(null);
    this.minBedroomsSig.set(null);
    this.minBathroomsSig.set(null);
    this.minParkingSig.set(null);
    this.minAreaSig.set(null);
    this.selectedKeywordsSig.set([]);
    this.neighborhoodFilter = '';
    this.maxPrice = null;
    if (this.type || this.purpose) {
      this.type = '';
      this.purpose = '';
      this.loadPortal();
    }
  }

  readonly contactTopics = [
    'Quero comprar um imóvel',
    'Quero alugar um imóvel',
    'Quero anunciar meu imóvel',
    'Tirar uma dúvida',
  ];

  socialIcon(key: SocialLinkItem['key']) {
    switch (key) {
      case 'instagram': return Instagram;
      case 'facebook': return Facebook;
      case 'youtube': return Youtube;
      case 'linkedin': return Linkedin;
      case 'tiktok': return Music2;
      default: return Globe;
    }
  }

  selectContactTopic(topic: string): void {
    this.contactMessage = `Olá! ${topic}.`;
  }

  private brokerId = '';
  private map?: L.Map;
  private tileLayer?: L.TileLayer;
  private markers = new Map<string, L.CircleMarker>();

  readonly activeTab = signal<'properties' | 'about' | 'financing' | 'contact'>('properties');
  readonly catalogFullMode = signal(false);
  readonly currentPage = signal(1);
  readonly pageSize = 12;
  readonly viewMode = signal<'grid' | 'list' | 'map'>('grid');

  readonly totalCatalogPages = computed(() =>
    Math.max(1, Math.ceil(this.visibleProperties().length / this.pageSize)),
  );

  readonly paginatedProperties = computed(() => {
    const all = this.visibleProperties();
    if (!this.catalogFullMode()) {
      return all.slice(0, 10);
    }
    const page = Math.min(this.currentPage(), this.totalCatalogPages());
    const start = (page - 1) * this.pageSize;
    return all.slice(start, start + this.pageSize);
  });

  openFullCatalog(): void {
    this.catalogFullMode.set(true);
    this.currentPage.set(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  exitFullCatalog(): void {
    this.catalogFullMode.set(false);
    this.currentPage.set(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  goToPage(page: number): void {
    this.currentPage.set(Math.max(1, Math.min(page, this.totalCatalogPages())));
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  }
  readonly mapLayer = signal<'streets' | 'satellite'>('streets');
  readonly scrolled = signal(false);
  readonly mobileMenuOpen = signal(false);
  readonly favorites = signal<string[]>(this.readFavorites());

  readonly portal = signal<PublicPortal | null>(null);
  readonly typeOptions: SelectOption[] = [
    { value: '', label: 'Tipo do imóvel' },
    ...(Object.entries(PROPERTY_TYPE_LABELS) as [PropertyType, string][]).map(([value, label]) => ({ value, label })),
  ];
  readonly neighborhoodOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Todos os bairros' },
    ...this.availableNeighborhoods().map((nb) => ({ value: nb, label: nb })),
  ]);
  readonly socialLinks = computed<SocialLinkItem[]>(() => buildSocialLinks(this.portal()?.broker));
  readonly properties = signal<PropertySummary[]>([]);
  readonly totalElements = signal(0);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  search = '';
  neighborhoodFilter = '';
  purpose: PropertyPurpose | '' = '';
  type: PropertyType | '' = '';
  maxPrice: number | null = null;

  // Financing simulator
  simPropertyValue = 500000;
  simDownPayment = 100000;
  simYears = 30;
  simAnnualRate = 10.5;
  simSystem: 'PRICE' | 'SAC' = 'SAC';
  readonly amortizationOptions: SelectOption[] = [
    { value: 'SAC', label: 'SAC (Parcelas decrescentes)' },
    { value: 'PRICE', label: 'PRICE (Parcelas fixas)' },
  ];

  // Contact form
  contactName = '';
  contactMessage = '';

  // WhatsApp floating widget
  readonly waWidgetOpen = signal(false);
  readonly waWidgetSending = signal(false);
  readonly selectedAttendantId = signal<string | null>(null);
  waLeadName = '';
  waLeadPhone = '';
  waLeadEmail = '';
  waLeadMessage = '';

  readonly portalAttendants = computed<BrokerAttendant[]>(() => {
    const broker = this.portal()?.broker;
    if (!broker) return [];
    if (broker.attendantsJson) {
      try {
        const parsed = JSON.parse(broker.attendantsJson);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return [...parsed].sort((a, b) => (b.primary ? 1 : 0) - (a.primary ? 1 : 0));
        }
      } catch {}
    }
    if (broker.phone) {
      return [{ id: 'default', sector: 'Atendimento', name: broker.name, whatsapp: broker.phone, primary: true }];
    }
    return [];
  });

  readonly activeAttendant = computed<BrokerAttendant | null>(() => {
    const list = this.portalAttendants();
    if (list.length === 0) return null;
    const selected = this.selectedAttendantId();
    return list.find((a) => a.id === selected) ?? list[0];
  });

  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;
  readonly typeEntries = Object.entries(PROPERTY_TYPE_LABELS);

  categoryImage(cat: { type: PropertyType; image: string }): string {
    const match = this.properties().find((p) => {
      if (!p.coverPhotoUrl) return false;
      if (cat.type === 'HOUSE') return p.type === 'HOUSE' || p.type === 'CONDO_HOUSE';
      return p.type === cat.type;
    });
    return match?.coverPhotoUrl || cat.image;
  }

  readonly categoryCards: { type: PropertyType; label: string; subtitle: string; icon: string; image: string }[] = [
    {
      type: 'HOUSE',
      label: 'Casas',
      subtitle: 'Conforto e espaço para você e sua família',
      icon: '🏠',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=700&q=75',
    },
    {
      type: 'APARTMENT',
      label: 'Apartamentos',
      subtitle: 'Praticidade e localização estratégica',
      icon: '🏢',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=700&q=75',
    },
    {
      type: 'LAND',
      label: 'Terrenos',
      subtitle: 'Invista no futuro e construa seu projeto',
      icon: '🌿',
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=75',
    },
    {
      type: 'COMMERCIAL',
      label: 'Comercial',
      subtitle: 'O espaço ideal para seu negócio crescer',
      icon: '💼',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=700&q=75',
    },
  ];

  readonly visibleProperties = computed(() => {
    const nb = (this.neighborhoodSig() || this.neighborhoodFilter).trim().toLowerCase();
    const minP = this.minPriceSig();
    const maxP = this.maxPriceSig() ?? this.maxPrice;
    const minBeds = this.minBedroomsSig();
    const minBaths = this.minBathroomsSig();
    const minPark = this.minParkingSig();
    const minArea = this.minAreaSig();
    const keywords = this.selectedKeywordsSig().map((k) => k.toLowerCase());

    return this.properties().filter((p) => {
      if (nb && !(p.neighborhood?.toLowerCase().includes(nb) ?? false)) return false;
      const price = this.purpose === 'RENT' ? p.rentPrice : p.salePrice ?? p.rentPrice;
      if (minP != null && (price == null || price < minP)) return false;
      if (maxP != null && price != null && price > maxP) return false;
      if (minBeds != null && (p.bedrooms == null || p.bedrooms < minBeds)) return false;
      if (minBaths != null && (p.bathrooms == null || p.bathrooms < minBaths)) return false;
      if (minPark != null && (p.parkingSpaces == null || p.parkingSpaces < minPark)) return false;
      if (minArea != null && (p.totalArea == null || p.totalArea < minArea)) return false;
      if (keywords.length > 0) {
        const hay = `${p.title} ${p.neighborhood ?? ''} ${p.city}`.toLowerCase();
        if (!keywords.every((k) => hay.includes(k))) return false;
      }
      return true;
    });
  });

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set((window.scrollY || 0) > 40);
  }

  ngOnInit(): void {
    this.brokerId = this.route.snapshot.paramMap.get('brokerId') ?? '';
    if (!this.brokerId) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }
    this.loadPortal();
  }

  ngOnDestroy(): void {
    this.destroyMap();
  }

  loadPortal(): void {
    this.loading.set(true);
    this.propertyService
      .getPublicPortal(this.brokerId, {
        search: this.search,
        purpose: this.purpose,
        type: this.type,
        size: 60,
      })
      .subscribe({
        next: (res) => {
          this.portal.set(res);
          this.properties.set(res.properties.content);
          this.totalElements.set(res.properties.totalElements);
          this.loading.set(false);
          this.applySeoAndTracking(res.broker);
          if (this.viewMode() === 'map') {
            setTimeout(() => this.initOrUpdateMap(), 50);
          }
        },
        error: () => {
          this.notFound.set(true);
          this.loading.set(false);
        },
      });
  }

  setTab(tab: 'properties' | 'about' | 'financing' | 'contact'): void {
    if (tab !== 'properties') this.destroyMap();
    this.mobileMenuOpen.set(false);
    this.activeTab.set(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  setPurpose(p: PropertyPurpose | ''): void {
    this.purpose = p;
    this.loadPortal();
  }

  filterByCategory(t: PropertyType): void {
    this.type = this.type === t ? '' : t;
    this.loadPortal();
    setTimeout(() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }), 100);
  }

  formatCategoryCount(t: PropertyType): string {
    const n = this.countByCategory(t);
    if (n === 0) return 'Explorar';
    return n === 1 ? '1 imóvel' : `${n} imóveis`;
  }

  countByCategory(t: PropertyType): number {
    if (t === 'HOUSE') {
      return this.properties().filter((p) => p.type === 'HOUSE' || p.type === 'CONDO_HOUSE').length;
    }
    return this.properties().filter((p) => p.type === t).length;
  }

  specsLine(item: PropertySummary): string {
    const parts: string[] = [];
    if (item.totalArea) parts.push(`${item.totalArea} m²`);
    if (item.bedrooms) parts.push(`${item.bedrooms} quarto${item.bedrooms > 1 ? 's' : ''}`);
    if (item.parkingSpaces) parts.push(`${item.parkingSpaces} vaga${item.parkingSpaces > 1 ? 's' : ''}`);
    return parts.join(' · ');
  }

  isFavorite(id: string): boolean {
    return this.favorites().includes(id);
  }

  toggleFavorite(id: string): void {
    this.favorites.update((list) => {
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  }

  private readFavorites(): string[] {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    } catch {
      return [];
    }
  }

  setViewMode(mode: 'grid' | 'list' | 'map'): void {
    if (mode !== 'map') this.destroyMap();
    this.viewMode.set(mode);
    if (mode === 'map') {
      setTimeout(() => this.initOrUpdateMap(), 60);
    }
  }

  setMapLayer(layer: 'streets' | 'satellite'): void {
    this.mapLayer.set(layer);
    if (this.map) {
      this.applyTileLayer(layer);
    }
  }

  focusPropertyOnMap(item: PropertySummary): void {
    const marker = this.markers.get(item.id);
    if (marker && this.map) {
      this.map.setView(marker.getLatLng(), 15, { animate: true });
      marker.openPopup();
    }
  }

  private initOrUpdateMap(): void {
    const container = document.getElementById('portal-leaflet-map');
    if (!container) return;

    this.destroyMap();
    this.map = L.map(container).setView([-21.21, -50.43], 13);
    this.applyTileLayer(this.mapLayer());

    const bounds: [number, number][] = [];
    const color = this.accentColor();

    for (const item of this.visibleProperties()) {
      if (item.latitude == null || item.longitude == null) continue;
      const latLng: [number, number] = [item.latitude, item.longitude];
      bounds.push(latLng);

      const price = item.salePrice
        ? item.salePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
        : item.rentPrice
          ? `${item.rentPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}/mês`
          : '';

      const popupHtml = `
        <div style="min-width:190px;font-family:sans-serif;">
          ${item.coverPhotoUrl ? `<img src="${item.coverPhotoUrl}" style="width:100%;height:96px;object-fit:cover;border-radius:6px;margin-bottom:6px;" />` : ''}
          <div style="font-size:11px;font-weight:700;color:${color};text-transform:uppercase;">${item.code}</div>
          <div style="font-size:13px;font-weight:600;color:#1B2430;margin:2px 0;">${item.title}</div>
          ${price ? `<div style="font-size:13px;font-weight:700;color:#1B2430;">${price}</div>` : ''}
          <a href="/p/${item.id}" style="display:inline-block;margin-top:6px;padding:4px 10px;background:${color};color:#fff;text-decoration:none;border-radius:4px;font-size:11px;font-weight:600;">Ver imóvel →</a>
        </div>
      `;

      const marker = L.circleMarker(latLng, {
        radius: 10,
        fillColor: color,
        color: '#FFFFFF',
        weight: 3,
        opacity: 1,
        fillOpacity: 0.95,
      })
        .addTo(this.map)
        .bindPopup(popupHtml);

      this.markers.set(item.id, marker);
    }

    if (bounds.length > 0) {
      this.map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
    }
  }

  private applyTileLayer(layer: 'streets' | 'satellite'): void {
    if (!this.map) return;
    if (this.tileLayer) {
      this.map.removeLayer(this.tileLayer);
    }
    const url =
      layer === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const attribution =
      layer === 'satellite' ? '© Esri World Imagery' : '© OpenStreetMap contributors';

    this.tileLayer = L.tileLayer(url, { attribution, maxZoom: 19 }).addTo(this.map);
  }

  private destroyMap(): void {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
    this.markers.clear();
  }

  simFinancedAmount(): number {
    return Math.max(0, (this.simPropertyValue || 0) - (this.simDownPayment || 0));
  }

  simMonthlyPayment(): number {
    const pv = this.simFinancedAmount();
    const n = Math.max(1, (this.simYears || 1) * 12);
    const i = (this.simAnnualRate || 0) / 100 / 12;
    if (pv <= 0) return 0;
    if (i <= 0) return pv / n;
    return (pv * (i * Math.pow(1 + i, n))) / (Math.pow(1 + i, n) - 1);
  }

  whatsappSimulationUrl(): string | null {
    const base = this.whatsappUrl();
    if (!base) return null;
    const text = encodeURIComponent(
      `Olá! Fiz uma simulação no seu portal: imóvel de R$ ${this.simPropertyValue.toLocaleString('pt-BR')}, entrada de R$ ${this.simDownPayment.toLocaleString('pt-BR')} em ${this.simYears} anos (parcela estimada de ${this.simMonthlyPayment().toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}). Podemos conversar?`,
    );
    return `${base}?text=${text}`;
  }

  sendContactWhatsapp(): void {
    const base = this.whatsappUrl();
    if (!base) return;
    const text = encodeURIComponent(
      `Olá! Sou ${this.contactName || 'um cliente'}. ${this.contactMessage || 'Gostaria de falar sobre imóveis disponíveis.'}`,
    );
    window.open(`${base}?text=${text}`, '_blank', 'noopener');
  }

  heroBannerUrl(): string {
    return (
      this.portal()?.broker?.bannerUrl ||
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85'
    );
  }

  accentColor(): string {
    return this.portal()?.broker?.primaryColor || '#CFA041';
  }

  submitWaWidget(): void {
    const att = this.activeAttendant();
    if (!att || !this.waLeadName.trim() || !this.waLeadPhone.trim()) return;
    this.waWidgetSending.set(true);

    const userMsg = this.waLeadMessage.trim() || 'Olá! Gostaria de falar sobre imóveis disponíveis.';
    const note = `[Widget WhatsApp · Setor: ${att.sector} (${att.name})] ${userMsg}`;
    const digits = att.whatsapp.replace(/\D/g, '');
    const fullNumber = digits.startsWith('55') ? digits : `55${digits}`;
    const waLink = `https://wa.me/${fullNumber}?text=${encodeURIComponent(`Olá ${att.name}! Sou ${this.waLeadName.trim()}. ${userMsg}`)}`;

    this.leadService
      .capturePublicPortal(this.brokerId, {
        name: this.waLeadName.trim(),
        phone: this.waLeadPhone.trim(),
        email: this.waLeadEmail.trim() || null,
        message: note,
      })
      .subscribe({
        next: () => {
          this.waWidgetSending.set(false);
          this.waWidgetOpen.set(false);
          window.open(waLink, '_blank', 'noopener');
        },
        error: () => {
          // Even if lead capture fails, still open WhatsApp so visitor is never blocked
          this.waWidgetSending.set(false);
          this.waWidgetOpen.set(false);
          window.open(waLink, '_blank', 'noopener');
        },
      });
  }

  private applySeoAndTracking(broker: PublicPortal['broker']): void {
    const pageTitle = broker.seoTitle?.trim() || `${broker.name} | Portal de Imóveis`;
    const description =
      broker.seoDescription?.trim() ||
      broker.bio?.trim() ||
      `Confira os imóveis disponíveis com ${broker.name}${broker.city ? ' em ' + broker.city : ''}.`;
    const ogImg = broker.ogImageUrl?.trim() || broker.bannerUrl?.trim() || broker.logoUrl?.trim();

    this.titleService.setTitle(pageTitle);
    this.metaService.updateTag({ name: 'description', content: description });
    if (broker.seoKeywords?.trim()) {
      this.metaService.updateTag({ name: 'keywords', content: broker.seoKeywords.trim() });
    }
    this.metaService.updateTag({ property: 'og:title', content: pageTitle });
    this.metaService.updateTag({ property: 'og:description', content: description });
    if (ogImg) {
      this.metaService.updateTag({ property: 'og:image', content: ogImg });
    }

    if (this.trackingInjected) return;
    this.trackingInjected = true;

    const gaId = broker.googleAnalyticsId?.trim();
    if (gaId && /^(G|UA)-[A-Za-z0-9-]+$/.test(gaId)) {
      const s1 = document.createElement('script');
      s1.async = true;
      s1.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(s1);
      const s2 = document.createElement('script');
      s2.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
      document.head.appendChild(s2);
    }

    const pixelId = broker.metaPixelId?.trim();
    if (pixelId && /^\d{8,20}$/.test(pixelId)) {
      const s = document.createElement('script');
      s.text = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`;
      document.head.appendChild(s);
    }
  }

  whatsappUrl(): string | null {
    const phone = this.portal()?.broker?.phone?.replace(/\D/g, '');
    if (!phone) return null;
    const full = phone.startsWith('55') ? phone : `55${phone}`;
    return `https://wa.me/${full}`;
  }
}
