import { CurrencyPipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import {
  PROPERTY_PURPOSE_LABELS,
  PROPERTY_TYPE_LABELS,
  PropertyPurpose,
  PropertySummary,
  PropertyType,
  PublicPortal,
} from '../../../core/models/property.models';
import { PropertyService } from '../../../core/services/property.service';

@Component({
  selector: 'app-public-portal',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <!-- Top Contact & Hours Bar (Print 1 style, driven by broker profile) -->
      @if (portal()?.broker; as broker) {
        <div class="hidden md:block bg-white border-b border-slate-200 text-xs text-slate-600">
          <div class="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between gap-4">
            <div class="flex items-center gap-5 flex-wrap">
              @if (broker.phone) {
                <span class="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <span [style.color]="accentColor()">☎</span> {{ broker.phone }}
                </span>
              }
              @if (broker.city) {
                <span class="inline-flex items-center gap-1.5">
                  <span [style.color]="accentColor()">📍</span>
                  {{ broker.city }}{{ broker.state ? ' / ' + broker.state : '' }}
                </span>
              }
              @if (broker.businessHours) {
                <span class="inline-flex items-center gap-1.5">
                  <span [style.color]="accentColor()">🕒</span> {{ broker.businessHours }}
                </span>
              }
            </div>
            @if (broker.creci) {
              <span class="font-semibold text-slate-700">CRECI {{ broker.creci }}</span>
            }
          </div>
        </div>
      }

      <!-- Main Header -->
      <header class="bg-[#1B2430] text-white sticky top-0 z-40 shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <button
              type="button"
              (click)="setTab('properties')"
              class="flex items-center gap-2.5 bg-white px-3.5 py-1.5 rounded-sm cursor-pointer"
            >
              @if (portal()?.broker?.logoUrl) {
                <img [src]="portal()!.broker.logoUrl!" [alt]="portal()!.broker.name" class="h-8 max-w-[140px] object-contain" />
              } @else {
                <svg class="w-5 h-5" [style.color]="accentColor()" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
                </svg>
                <span class="text-sm font-extrabold text-[#1B2430]">
                  {{ portal()?.broker?.name || 'Kaza' }}
                </span>
              }
            </button>

            <nav class="flex items-center gap-1 text-sm font-medium">
              <button
                type="button"
                (click)="setTab('properties')"
                class="px-3.5 py-2 rounded-sm transition-colors cursor-pointer"
                [style.background-color]="activeTab() === 'properties' ? accentColor() : 'transparent'"
                [class]="activeTab() === 'properties' ? 'text-white font-semibold' : 'text-slate-200 hover:bg-white/10'"
              >
                Imóveis
              </button>
              <button
                type="button"
                (click)="setTab('about')"
                class="px-3.5 py-2 rounded-sm transition-colors cursor-pointer"
                [style.background-color]="activeTab() === 'about' ? accentColor() : 'transparent'"
                [class]="activeTab() === 'about' ? 'text-white font-semibold' : 'text-slate-200 hover:bg-white/10'"
              >
                Sobre
              </button>
              <button
                type="button"
                (click)="setTab('financing')"
                class="px-3.5 py-2 rounded-sm transition-colors cursor-pointer"
                [style.background-color]="activeTab() === 'financing' ? accentColor() : 'transparent'"
                [class]="activeTab() === 'financing' ? 'text-white font-semibold' : 'text-slate-200 hover:bg-white/10'"
              >
                Financiamento
              </button>
            </nav>
          </div>

          <div class="flex items-center gap-3">
            @if (portal()?.broker?.instagram) {
              <span class="hidden lg:inline text-xs text-slate-300">{{ portal()!.broker.instagram }}</span>
            }
            @if (whatsappUrl(); as wa) {
              <a
                [href]="wa"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                WhatsApp
              </a>
            }
          </div>
        </div>
      </header>

      @if (notFound()) {
        <main class="flex-1 max-w-3xl w-full mx-auto px-4 py-16">
          <div class="bg-white border border-slate-200 rounded-sm p-12 text-center space-y-2">
            <h1 class="text-2xl font-light text-[#1B2430]">Portal não encontrado</h1>
            <p class="text-sm text-slate-500">Verifique o link com o corretor responsável.</p>
          </div>
        </main>
      } @else if (activeTab() === 'about') {
        <!-- ABOUT TAB -->
        @if (portal()?.broker; as broker) {
          <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 animate-fade-up">
            <div
              class="bg-white border border-slate-200 border-t-4 rounded-sm shadow-sm p-6 sm:p-10 space-y-6"
              [style.border-top-color]="accentColor()"
            >
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div class="flex items-center gap-4">
                  @if (broker.logoUrl) {
                    <div class="h-20 w-20 shrink-0 rounded-sm border border-slate-200 bg-white p-2 flex items-center justify-center shadow-xs">
                      <img [src]="broker.logoUrl" [alt]="broker.name" class="max-h-full max-w-full object-contain" />
                    </div>
                  } @else {
                    <div
                      class="h-16 w-16 shrink-0 rounded-sm text-white flex items-center justify-center font-bold text-2xl"
                      [style.background-color]="accentColor()"
                    >
                      {{ broker.name.charAt(0).toUpperCase() }}
                    </div>
                  }

                  <div>
                    <h1 class="text-2xl sm:text-3xl font-semibold text-[#1B2430]">{{ broker.name }}</h1>
                    <div class="flex flex-wrap items-center gap-2 mt-1.5">
                      @if (broker.creci) {
                        <span class="px-2.5 py-0.5 rounded-sm text-xs font-semibold text-white" [style.background-color]="accentColor()">
                          CRECI {{ broker.creci }}
                        </span>
                      }
                      @if (broker.city) {
                        <span class="text-xs text-slate-500">📍 {{ broker.city }}{{ broker.state ? '/' + broker.state : '' }}</span>
                      }
                    </div>
                  </div>
                </div>

                @if (whatsappUrl(); as wa) {
                  <a
                    [href]="wa"
                    target="_blank"
                    rel="noopener"
                    class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    Falar no WhatsApp
                  </a>
                }
              </div>

              @if (broker.businessHours) {
                <div class="text-xs text-slate-600 bg-[#F6F7F9] border border-slate-200 rounded-sm px-4 py-2.5">
                  <strong>Horário de atendimento:</strong> {{ broker.businessHours }}
                </div>
              }

              @if (broker.bio) {
                <div class="space-y-2">
                  <h2 class="text-xs font-semibold uppercase tracking-widest text-slate-400">Sobre</h2>
                  <p class="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">{{ broker.bio }}</p>
                </div>
              }

              <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span class="text-xs text-slate-500">{{ totalElements() }} imóvel(is) disponível(is) na carteira</span>
                <button
                  type="button"
                  (click)="setTab('properties')"
                  class="px-5 py-2 rounded-sm text-white text-xs font-semibold uppercase tracking-wider cursor-pointer hover:opacity-90"
                  [style.background-color]="accentColor()"
                >
                  Ver imóveis
                </button>
              </div>
            </div>
          </main>
        }
      } @else if (activeTab() === 'financing') {
        <!-- FINANCING SIMULATOR TAB -->
        <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 animate-fade-up">
          <div
            class="bg-white border border-slate-200 border-t-4 rounded-sm shadow-sm p-6 sm:p-10 space-y-6"
            [style.border-top-color]="accentColor()"
          >
            <div>
              <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Simulador de Financiamento</h1>
              <p class="text-sm text-slate-500 mt-1">Faça uma estimativa rápida de parcela (Tabela Price) e tire dúvidas com o corretor.</p>
            </div>

            <div class="grid sm:grid-cols-2 gap-5">
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Valor do Imóvel (R$)</label>
                <input type="number" [(ngModel)]="simPropertyValue" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Entrada (R$)</label>
                <input type="number" [(ngModel)]="simDownPayment" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Prazo (anos)</label>
                <input type="number" [(ngModel)]="simYears" min="1" max="35" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Taxa de Juros (% ao ano)</label>
                <input type="number" step="0.1" [(ngModel)]="simAnnualRate" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm" />
              </div>
            </div>

            <div class="grid sm:grid-cols-2 gap-4 bg-[#F6F7F9] border border-slate-200 rounded-sm p-5">
              <div>
                <span class="text-xs uppercase tracking-wider text-slate-500">Valor Financiado</span>
                <div class="text-2xl font-bold text-[#1B2430] mt-1">
                  {{ simFinancedAmount() | currency:'BRL':'symbol':'1.0-0' }}
                </div>
              </div>
              <div>
                <span class="text-xs uppercase tracking-wider text-slate-500">Parcela Mensal Estimada</span>
                <div class="text-2xl font-bold mt-1" [style.color]="accentColor()">
                  {{ simMonthlyPayment() | currency:'BRL':'symbol':'1.2-2' }}
                </div>
              </div>
            </div>

            @if (whatsappSimulationUrl(); as waSim) {
              <div class="flex justify-end">
                <a
                  [href]="waSim"
                  target="_blank"
                  rel="noopener"
                  class="px-6 py-3 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Enviar simulação no WhatsApp
                </a>
              </div>
            }
          </div>
        </main>
      } @else {
        <!-- PROPERTIES TAB (Home) -->
        <!-- Hero Search Banner (Print 1 style) -->
        <section
          class="relative py-16 sm:py-24 bg-cover bg-center bg-[#1B2430]"
          [style.background-image]="'url(' + heroBannerUrl() + ')'"
        >
          <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/65"></div>

          <div class="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
            <div class="space-y-2 text-white">
              <h1 class="text-3xl sm:text-5xl font-semibold tracking-tight drop-shadow-sm">
                Encontre seu imóvel ideal
              </h1>
              <p class="text-sm sm:text-base text-white/85">
                Casas, apartamentos, terrenos e salas para comprar ou alugar{{ portal()?.broker?.city ? ' em ' + portal()!.broker.city : '' }}.
              </p>
            </div>

            <!-- Purpose Quick Pills (Todos / Comprar / Alugar) -->
            <div class="inline-flex items-center gap-2">
              <button
                type="button"
                (click)="setPurpose('')"
                class="px-5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                [style.background-color]="purpose === '' ? accentColor() : '#FFFFFF'"
                [class]="purpose === '' ? 'text-white' : 'text-[#1B2430] hover:bg-slate-100'"
              >
                Todos
              </button>
              <button
                type="button"
                (click)="setPurpose('SALE')"
                class="px-5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                [style.background-color]="purpose === 'SALE' ? accentColor() : '#FFFFFF'"
                [class]="purpose === 'SALE' ? 'text-white' : 'text-[#1B2430] hover:bg-slate-100'"
              >
                Comprar
              </button>
              <button
                type="button"
                (click)="setPurpose('RENT')"
                class="px-5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                [style.background-color]="purpose === 'RENT' ? accentColor() : '#FFFFFF'"
                [class]="purpose === 'RENT' ? 'text-white' : 'text-[#1B2430] hover:bg-slate-100'"
              >
                Alugar
              </button>
            </div>

            <!-- Floating White Search Bar -->
            <form (ngSubmit)="loadPortal()" class="bg-white rounded-md shadow-2xl p-3 sm:p-4 text-left">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
                <div class="lg:col-span-3">
                  <select [(ngModel)]="type" name="type" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm bg-white text-slate-700">
                    <option value="">Tipo do imóvel</option>
                    @for (entry of typeEntries; track entry[0]) {
                      <option [value]="entry[0]">{{ entry[1] }}</option>
                    }
                  </select>
                </div>
                <div class="lg:col-span-3">
                  <input
                    type="text"
                    [(ngModel)]="neighborhoodFilter"
                    name="neighborhoodFilter"
                    placeholder="Bairro..."
                    class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm text-slate-800"
                  />
                </div>
                <div class="lg:col-span-3">
                  <input
                    type="text"
                    [(ngModel)]="search"
                    name="search"
                    placeholder="Código, título ou cidade..."
                    class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm text-slate-800"
                  />
                </div>
                <div class="lg:col-span-3 flex gap-2">
                  <input
                    type="number"
                    [(ngModel)]="maxPrice"
                    name="maxPrice"
                    placeholder="Valor máx."
                    class="w-1/2 h-11 px-2.5 rounded-sm border border-slate-300 text-sm text-slate-800"
                  />
                  <button
                    type="submit"
                    class="w-1/2 h-11 rounded-sm text-white text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                    [style.background-color]="accentColor()"
                  >
                    Buscar
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>

        <!-- Category Cards (Print 2 style) -->
        <section class="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-12 pb-4">
          <div class="text-center max-w-xl mx-auto mb-8">
            <h2 class="text-2xl sm:text-3xl font-light text-[#1B2430]">O imóvel certo para cada momento</h2>
            <p class="text-xs sm:text-sm text-slate-500 mt-1">Explore nossas categorias e filtre com um clique.</p>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            @for (cat of categoryCards; track cat.type) {
              <button
                type="button"
                (click)="filterByCategory(cat.type)"
                class="group bg-white border rounded-md overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-center cursor-pointer flex flex-col"
                [style.border-color]="type === cat.type ? accentColor() : '#e2e8f0'"
              >
                <div class="h-32 sm:h-36 w-full overflow-hidden bg-slate-200">
                  <img [src]="cat.image" [alt]="cat.label" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div class="px-4 pb-5 pt-0 flex-1 flex flex-col items-center">
                  <div
                    class="-mt-5 h-10 w-10 rounded-full bg-white border-2 flex items-center justify-center text-sm shadow-sm"
                    [style.border-color]="accentColor()"
                    [style.color]="accentColor()"
                  >
                    {{ cat.icon }}
                  </div>
                  <h3 class="font-semibold text-[#1B2430] mt-2">{{ cat.label }}</h3>
                  <p class="text-xs text-slate-500 mt-1 line-clamp-2">{{ cat.subtitle }}</p>
                  <span
                    class="mt-3 px-3 py-1 rounded-full border text-[11px] font-semibold uppercase tracking-wider"
                    [style.border-color]="accentColor()"
                    [style.color]="accentColor()"
                  >
                    {{ countByCategory(cat.type) }} imóvel(is)
                  </span>
                </div>
              </button>
            }
          </div>
        </section>

        <!-- Catalog + View Switcher (Grade | Lista | Mapa) -->
        <main id="catalogo" class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 class="text-xl sm:text-2xl font-semibold text-[#1B2430]">Todos os Imóveis</h2>
              <p class="text-xs text-slate-500 mt-0.5">{{ visibleProperties().length }} imóvel(is) encontrado(s)</p>
            </div>

            <!-- View Mode Switcher (Print 3 style) -->
            <div class="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-sm p-1 shadow-xs self-start sm:self-auto">
              <button
                type="button"
                (click)="setViewMode('grid')"
                class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                [style.background-color]="viewMode() === 'grid' ? accentColor() : 'transparent'"
                [class]="viewMode() === 'grid' ? 'text-white' : 'text-slate-600 hover:bg-slate-100'"
              >
                ⊞ Grade
              </button>
              <button
                type="button"
                (click)="setViewMode('list')"
                class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                [style.background-color]="viewMode() === 'list' ? accentColor() : 'transparent'"
                [class]="viewMode() === 'list' ? 'text-white' : 'text-slate-600 hover:bg-slate-100'"
              >
                ☰ Lista
              </button>
              <button
                type="button"
                (click)="setViewMode('map')"
                class="px-3 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                [style.background-color]="viewMode() === 'map' ? accentColor() : 'transparent'"
                [class]="viewMode() === 'map' ? 'text-white' : 'text-slate-600 hover:bg-slate-100'"
              >
                🗺 Mapa / Satélite
              </button>
            </div>
          </div>

          @if (loading()) {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (n of [1, 2, 3]; track n) {
                <div class="bg-white border border-slate-200 rounded-sm h-72 animate-pulse"></div>
              }
            </div>
          } @else if (visibleProperties().length === 0) {
            <div class="bg-white border border-slate-200 rounded-sm p-12 text-center text-sm text-slate-500">
              Nenhum imóvel disponível com os filtros selecionados.
            </div>
          } @else if (viewMode() === 'map') {
            <!-- MAP + SPLIT LIST VIEW (Print 3 style!) -->
            <div class="grid lg:grid-cols-12 gap-5 items-start">
              <!-- Compact scrollable list on the left -->
              <div class="lg:col-span-5 space-y-3 max-h-[600px] overflow-y-auto pr-1">
                @for (item of visibleProperties(); track item.id) {
                  <div
                    (click)="focusPropertyOnMap(item)"
                    class="bg-white border border-slate-200 hover:border-[#CFA041] rounded-sm p-3 flex gap-3 items-center shadow-xs transition-all cursor-pointer"
                  >
                    <div class="w-24 h-20 shrink-0 rounded-sm bg-slate-100 overflow-hidden relative">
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
                        <a
                          [routerLink]="['/p', item.id]"
                          (click)="$event.stopPropagation()"
                          class="text-[11px] font-semibold uppercase underline"
                          [style.color]="accentColor()"
                        >
                          Detalhes →
                        </a>
                      </div>
                    </div>
                  </div>
                }
              </div>

              <!-- Interactive Leaflet Map with Streets / Satellite Toggle -->
              <div class="lg:col-span-7 bg-white border border-slate-200 rounded-sm overflow-hidden shadow-sm relative">
                <div class="absolute top-3 right-3 z-[400] inline-flex bg-white border border-slate-300 rounded-sm shadow-md overflow-hidden">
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
                    🛰 Satélite
                  </button>
                </div>
                <div id="portal-leaflet-map" class="w-full h-[540px] sm:h-[600px]"></div>
              </div>
            </div>
          } @else if (viewMode() === 'list') {
            <!-- LIST VIEW -->
            <div class="space-y-4">
              @for (item of visibleProperties(); track item.id) {
                <a
                  [routerLink]="['/p', item.id]"
                  class="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row"
                >
                  <div class="sm:w-64 h-48 sm:h-auto shrink-0 bg-slate-200 relative">
                    @if (item.coverPhotoUrl) {
                      <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover" />
                    }
                    <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-sm bg-[#1B2430]/90 text-white text-xs font-medium">
                      {{ purposeLabels[item.purpose] }}
                    </span>
                  </div>
                  <div class="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span class="text-xs font-semibold uppercase tracking-wider" [style.color]="accentColor()">
                        {{ typeLabels[item.type] }} • {{ item.code }}
                      </span>
                      <h3 class="text-lg font-semibold text-[#1B2430] mt-1">{{ item.title }}</h3>
                      <p class="text-xs text-slate-500 mt-0.5">
                        {{ item.neighborhood ? item.neighborhood + ', ' : '' }}{{ item.city }} - {{ item.state }}
                      </p>
                    </div>
                    <div class="flex flex-wrap items-center justify-between gap-4 pt-4 mt-4 border-t border-slate-100">
                      <div class="flex flex-wrap gap-3 text-xs text-slate-600">
                        @if (item.bedrooms !== null) { <span>{{ item.bedrooms }} dorm.</span> }
                        @if (item.bathrooms !== null) { <span>{{ item.bathrooms }} banh.</span> }
                        @if (item.parkingSpaces !== null) { <span>{{ item.parkingSpaces }} vaga(s)</span> }
                        @if (item.totalArea !== null) { <span>{{ item.totalArea }} m²</span> }
                      </div>
                      <div class="text-lg font-bold text-[#1B2430]">
                        @if (item.salePrice) { {{ item.salePrice | currency:'BRL':'symbol':'1.0-0' }} }
                        @if (item.rentPrice) { <span class="text-sm font-medium text-slate-600 ml-2">{{ item.rentPrice | currency:'BRL':'symbol':'1.0-0' }}/mês</span> }
                      </div>
                    </div>
                  </div>
                </a>
              }
            </div>
          } @else {
            <!-- GRID VIEW -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (item of visibleProperties(); track item.id; let idx = $index) {
                <a
                  [routerLink]="['/p', item.id]"
                  class="group bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 flex flex-col animate-fade-up"
                  [style.animation-delay]="(idx * 60) + 'ms'"
                >
                  <div class="relative h-56 bg-slate-200 overflow-hidden">
                    @if (item.coverPhotoUrl) {
                      <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    } @else {
                      <div class="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400 text-xs">
                        Sem foto
                      </div>
                    }
                    <div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent"></div>
                    <span class="absolute top-3 right-3 px-2.5 py-1 rounded-sm bg-[#1B2430]/90 text-white text-xs font-medium">
                      {{ purposeLabels[item.purpose] }}
                    </span>
                    <div class="absolute bottom-3 left-3 text-white">
                      @if (item.salePrice) {
                        <div class="text-lg font-semibold leading-tight">
                          {{ item.salePrice | currency:'BRL':'symbol':'1.0-0' }}
                        </div>
                      }
                      @if (item.rentPrice) {
                        <div class="text-sm font-medium text-white/90">
                          {{ item.rentPrice | currency:'BRL':'symbol':'1.0-0' }} /mês
                        </div>
                      }
                    </div>
                  </div>

                  <div class="p-4 flex-1 flex flex-col">
                    <span class="text-xs font-semibold uppercase tracking-wider" [style.color]="accentColor()">
                      {{ typeLabels[item.type] }} • {{ item.code }}
                    </span>
                    <h3 class="font-semibold text-[#1B2430] text-base mt-1 line-clamp-1">{{ item.title }}</h3>
                    <p class="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {{ item.neighborhood ? item.neighborhood + ', ' : '' }}{{ item.city }} - {{ item.state }}
                    </p>

                    <div class="flex flex-wrap gap-3 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600">
                      @if (item.bedrooms !== null) { <span>{{ item.bedrooms }} dorm.</span> }
                      @if (item.bathrooms !== null) { <span>{{ item.bathrooms }} banh.</span> }
                      @if (item.parkingSpaces !== null) { <span>{{ item.parkingSpaces }} vaga(s)</span> }
                      @if (item.totalArea !== null) { <span>{{ item.totalArea }} m²</span> }
                    </div>
                  </div>
                </a>
              }
            </div>
          }
        </main>
      }

      <footer class="bg-[#1B2430] text-slate-400 py-6 text-center text-xs">
        © 2026 {{ portal()?.broker?.name || 'Kaza' }} • Portal de Imóveis
      </footer>
    </div>
  `,
})
export class PublicPortalComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);

  private brokerId = '';
  private map?: L.Map;
  private tileLayer?: L.TileLayer;
  private markers = new Map<string, L.CircleMarker>();

  readonly activeTab = signal<'properties' | 'about' | 'financing'>('properties');
  readonly viewMode = signal<'grid' | 'list' | 'map'>('grid');
  readonly mapLayer = signal<'streets' | 'satellite'>('streets');
  readonly portal = signal<PublicPortal | null>(null);
  readonly properties = signal<PropertySummary[]>([]);
  readonly totalElements = signal(0);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  search = '';
  neighborhoodFilter = '';
  purpose: PropertyPurpose | '' = '';
  type: PropertyType | '' = '';
  maxPrice: number | null = null;

  // Financing simulator defaults
  simPropertyValue = 500000;
  simDownPayment = 100000;
  simYears = 30;
  simAnnualRate = 10.5;

  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;
  readonly typeEntries = Object.entries(PROPERTY_TYPE_LABELS);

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
    const nb = this.neighborhoodFilter.trim().toLowerCase();
    return this.properties().filter((p) => {
      if (nb && !(p.neighborhood?.toLowerCase().includes(nb) ?? false)) return false;
      const price = this.purpose === 'RENT' ? p.rentPrice : p.salePrice ?? p.rentPrice;
      if (this.maxPrice != null && price != null && price > this.maxPrice) return false;
      return true;
    });
  });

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

  setTab(tab: 'properties' | 'about' | 'financing'): void {
    if (tab !== 'properties') this.destroyMap();
    this.activeTab.set(tab);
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

  countByCategory(t: PropertyType): number {
    if (t === 'HOUSE') {
      return this.properties().filter((p) => p.type === 'HOUSE' || p.type === 'CONDO_HOUSE').length;
    }
    return this.properties().filter((p) => p.type === t).length;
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
          ${item.coverPhotoUrl ? `<img src="${item.coverPhotoUrl}" style="width:100%;height:96px;object-fit:cover;border-radius:3px;margin-bottom:6px;" />` : ''}
          <div style="font-size:11px;font-weight:700;color:${color};text-transform:uppercase;">${item.code}</div>
          <div style="font-size:13px;font-weight:600;color:#1B2430;margin:2px 0;">${item.title}</div>
          ${price ? `<div style="font-size:13px;font-weight:700;color:#1B2430;">${price}</div>` : ''}
          <a href="/p/${item.id}" style="display:inline-block;margin-top:6px;padding:4px 10px;background:${color};color:#fff;text-decoration:none;border-radius:2px;font-size:11px;font-weight:600;">Ver imóvel →</a>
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

  heroBannerUrl(): string {
    return (
      this.portal()?.broker?.bannerUrl ||
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85'
    );
  }

  accentColor(): string {
    return this.portal()?.broker?.primaryColor || '#CFA041';
  }

  whatsappUrl(): string | null {
    const phone = this.portal()?.broker?.phone?.replace(/\D/g, '');
    if (!phone) return null;
    const full = phone.startsWith('55') ? phone : `55${phone}`;
    return `https://wa.me/${full}`;
  }
}
