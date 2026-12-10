import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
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
      <!-- Top Header with Imóveis / Sobre Navigation -->
      <header class="bg-[#1B2430] text-white sticky top-0 z-40 shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <button
              type="button"
              (click)="activeTab.set('properties')"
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
                (click)="activeTab.set('properties')"
                class="px-3.5 py-2 rounded-sm transition-colors cursor-pointer"
                [style.background-color]="activeTab() === 'properties' ? accentColor() : 'transparent'"
                [class]="activeTab() === 'properties' ? 'text-white font-semibold' : 'text-slate-200 hover:bg-white/10'"
              >
                Imóveis
              </button>
              <button
                type="button"
                (click)="activeTab.set('about')"
                class="px-3.5 py-2 rounded-sm transition-colors cursor-pointer"
                [style.background-color]="activeTab() === 'about' ? accentColor() : 'transparent'"
                [class]="activeTab() === 'about' ? 'text-white font-semibold' : 'text-slate-200 hover:bg-white/10'"
              >
                Sobre
              </button>
            </nav>
          </div>

          <div class="flex items-center gap-3">
            @if (portal()?.broker?.instagram) {
              <span class="hidden md:inline text-xs text-slate-300">{{ portal()!.broker.instagram }}</span>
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
      } @else {
        <!-- Clean Custom Banner -->
        @if (portal()?.broker?.bannerUrl) {
          <div
            class="w-full h-52 sm:h-64 bg-cover bg-center bg-slate-900 relative"
            [style.background-image]="'url(' + portal()!.broker.bannerUrl + ')'"
          >
            <div class="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent"></div>
          </div>
        }

        @if (activeTab() === 'about') {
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
                        @if (broker.instagram) {
                          <span class="text-xs text-slate-500">{{ broker.instagram }}</span>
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

                @if (broker.bio) {
                  <div class="space-y-2">
                    <h2 class="text-xs font-semibold uppercase tracking-widest text-slate-400">Sobre</h2>
                    <p class="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">{{ broker.bio }}</p>
                  </div>
                } @else {
                  <p class="text-sm text-slate-500">Nenhuma apresentação cadastrada ainda.</p>
                }

                <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span class="text-xs text-slate-500">{{ totalElements() }} imóvel(is) disponível(is) na carteira</span>
                  <button
                    type="button"
                    (click)="activeTab.set('properties')"
                    class="px-5 py-2 rounded-sm text-white text-xs font-semibold uppercase tracking-wider cursor-pointer hover:opacity-90"
                    [style.background-color]="accentColor()"
                  >
                    Ver imóveis
                  </button>
                </div>
              </div>
            </main>
          }
        } @else {
          <!-- PROPERTIES TAB (Home) -->
          <div class="max-w-7xl w-full mx-auto px-4 sm:px-6" [class]="portal()?.broker?.bannerUrl ? '-mt-8 relative z-10' : 'pt-8'">
            <!-- Advanced Search & Filter Card -->
            <form
              (ngSubmit)="loadPortal()"
              class="bg-white border border-slate-200 border-t-4 rounded-sm p-5 shadow-md animate-fade-up space-y-3"
              [style.border-top-color]="accentColor()"
            >
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                <div class="lg:col-span-3">
                  <input
                    type="text"
                    [(ngModel)]="search"
                    name="search"
                    placeholder="Código, título ou cidade..."
                    class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none"
                  />
                </div>
                <div class="lg:col-span-2">
                  <input
                    type="text"
                    [(ngModel)]="neighborhoodFilter"
                    name="neighborhoodFilter"
                    placeholder="Bairro..."
                    class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none"
                  />
                </div>
                <div class="lg:col-span-2">
                  <select [(ngModel)]="purpose" name="purpose" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm bg-white">
                    <option value="">- Pretensão -</option>
                    <option value="SALE">Comprar</option>
                    <option value="RENT">Alugar</option>
                  </select>
                </div>
                <div class="lg:col-span-2">
                  <select [(ngModel)]="type" name="type" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm bg-white">
                    <option value="">- Tipo -</option>
                    @for (entry of typeEntries; track entry[0]) {
                      <option [value]="entry[0]">{{ entry[1] }}</option>
                    }
                  </select>
                </div>
                <div class="lg:col-span-1">
                  <input
                    type="number"
                    [(ngModel)]="minPrice"
                    name="minPrice"
                    placeholder="Mín R$"
                    class="w-full h-10 px-2.5 rounded-sm border border-slate-300 text-sm focus:outline-none"
                  />
                </div>
                <div class="lg:col-span-1">
                  <input
                    type="number"
                    [(ngModel)]="maxPrice"
                    name="maxPrice"
                    placeholder="Máx R$"
                    class="w-full h-10 px-2.5 rounded-sm border border-slate-300 text-sm focus:outline-none"
                  />
                </div>
                <div class="lg:col-span-1">
                  <button
                    type="submit"
                    class="w-full h-10 rounded-sm text-white text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-90 cursor-pointer"
                    [style.background-color]="accentColor()"
                  >
                    Buscar
                  </button>
                </div>
              </div>
            </form>
          </div>

          <!-- Main Catalog -->
          <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-9 space-y-7">
            <div class="text-center max-w-xl mx-auto animate-fade-up delay-100">
              <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Encontre seu imóvel</h1>
              <div class="flex flex-col items-center gap-1 my-2.5">
                <span class="w-16 h-[2px]" [style.background-color]="accentColor()"></span>
                <span class="w-8 h-[1px] opacity-60" [style.background-color]="accentColor()"></span>
              </div>
              <p class="text-xs text-slate-500">
                {{ visibleProperties().length }} imóvel(is) disponível(is)
              </p>
            </div>

            <!-- Grid -->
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
            } @else {
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                @for (item of visibleProperties(); track item.id; let idx = $index) {
                  <a
                    [routerLink]="['/p', item.id]"
                    class="group bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300 flex flex-col animate-fade-up"
                    [style.animation-delay]="(idx * 70) + 'ms'"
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
      }

      <footer class="bg-[#1B2430] text-slate-400 py-6 text-center text-xs">
        © 2026 {{ portal()?.broker?.name || 'Kaza' }} • Portal de Imóveis
      </footer>
    </div>
  `,
})
export class PublicPortalComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);

  private brokerId = '';

  readonly activeTab = signal<'properties' | 'about'>('properties');
  readonly portal = signal<PublicPortal | null>(null);
  readonly properties = signal<PropertySummary[]>([]);
  readonly totalElements = signal(0);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  search = '';
  neighborhoodFilter = '';
  purpose: PropertyPurpose | '' = '';
  type: PropertyType | '' = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;
  readonly typeEntries = Object.entries(PROPERTY_TYPE_LABELS);

  readonly visibleProperties = computed(() => {
    const nb = this.neighborhoodFilter.trim().toLowerCase();
    return this.properties().filter((p) => {
      if (nb && !(p.neighborhood?.toLowerCase().includes(nb) ?? false)) return false;
      const price = this.purpose === 'RENT' ? p.rentPrice : p.salePrice ?? p.rentPrice;
      if (this.minPrice != null && price != null && price < this.minPrice) return false;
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

  loadPortal(): void {
    this.loading.set(true);
    this.propertyService
      .getPublicPortal(this.brokerId, {
        search: this.search,
        purpose: this.purpose,
        type: this.type,
        size: 50,
      })
      .subscribe({
        next: (res) => {
          this.portal.set(res);
          this.properties.set(res.properties.content);
          this.totalElements.set(res.properties.totalElements);
          this.loading.set(false);
        },
        error: () => {
          this.notFound.set(true);
          this.loading.set(false);
        },
      });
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
