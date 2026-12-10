import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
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
      <!-- Header -->
      <header class="bg-[#1B2430] text-white shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-2.5 bg-white px-3.5 py-1.5 rounded-sm">
            @if (portal()?.broker?.logoUrl) {
              <img [src]="portal()!.broker.logoUrl!" [alt]="portal()!.broker.name" class="h-8 max-w-[140px] object-contain" />
            } @else {
              <svg class="w-5 h-5" [style.color]="accentColor()" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
              </svg>
              <div class="leading-none">
                <span class="block text-sm font-extrabold text-[#1B2430]">
                  {{ portal()?.broker?.name || 'CorretorPro' }}
                </span>
                @if (portal()?.broker?.creci) {
                  <span class="block text-[10px] font-semibold tracking-wider" [style.color]="accentColor()">
                    CRECI {{ portal()!.broker.creci }}
                  </span>
                }
              </div>
            }
          </div>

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
      </header>

      <!-- Optional Custom Banner -->
      @if (portal()?.broker?.bannerUrl) {
        <div
          class="relative h-56 sm:h-72 bg-cover bg-center flex items-center justify-center"
          [style.background-image]="'url(' + portal()!.broker.bannerUrl + ')'"
        >
          <div class="absolute inset-0 bg-black/50"></div>
          <div class="relative z-10 text-center text-white px-4 max-w-2xl">
            <h1 class="text-3xl sm:text-4xl font-light">{{ portal()!.broker.name }}</h1>
            @if (portal()!.broker.bio) {
              <p class="text-sm sm:text-base text-white/85 mt-2">{{ portal()!.broker.bio }}</p>
            }
          </div>
        </div>
      }

      <!-- Main -->
      <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        @if (notFound()) {
          <div class="bg-white border border-slate-200 rounded-sm p-12 text-center space-y-2">
            <h1 class="text-2xl font-light text-[#1B2430]">Portal não encontrado</h1>
            <p class="text-sm text-slate-500">Verifique o link com o corretor responsável.</p>
          </div>
        } @else {
          <!-- Title -->
          <div class="text-center max-w-xl mx-auto">
            <h1 class="text-3xl font-light text-[#1B2430]">Encontre seu imóvel</h1>
            <div class="flex flex-col items-center gap-1 my-3">
              <span class="w-16 h-[2px] bg-[#CFA041]"></span>
              <span class="w-8 h-[1px] bg-[#CFA041]/60"></span>
            </div>
            <p class="text-sm text-slate-500">
              {{ totalElements() }} imóvel(is) disponível(is) na carteira de {{ portal()?.broker?.name }}.
            </p>
          </div>

          <!-- Search Bar -->
          <form (ngSubmit)="loadPortal()" class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs">
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div class="sm:col-span-5">
                <input
                  type="text"
                  [(ngModel)]="search"
                  name="search"
                  placeholder="Código do imóvel, bairro, cidade..."
                  class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                />
              </div>
              <div class="sm:col-span-3">
                <select [(ngModel)]="purpose" name="purpose" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm bg-white">
                  <option value="">- Pretensão -</option>
                  <option value="SALE">Comprar</option>
                  <option value="RENT">Alugar</option>
                </select>
              </div>
              <div class="sm:col-span-2">
                <select [(ngModel)]="type" name="type" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm bg-white">
                  <option value="">- Tipo -</option>
                  @for (entry of typeEntries; track entry[0]) {
                    <option [value]="entry[0]">{{ entry[1] }}</option>
                  }
                </select>
              </div>
              <div class="sm:col-span-2">
                <button
                  type="submit"
                  class="w-full h-10 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Buscar
                </button>
              </div>
            </div>
          </form>

          <!-- Grid -->
          @if (loading()) {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (n of [1, 2, 3]; track n) {
                <div class="bg-white border border-slate-200 rounded-sm h-72 animate-pulse"></div>
              }
            </div>
          } @else if (properties().length === 0) {
            <div class="bg-white border border-slate-200 rounded-sm p-12 text-center text-sm text-slate-500">
              Nenhum imóvel disponível com os filtros selecionados.
            </div>
          } @else {
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              @for (item of properties(); track item.id) {
                <a
                  [routerLink]="['/p', item.id]"
                  class="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <div class="relative h-56 bg-slate-200 overflow-hidden">
                    @if (item.coverPhotoUrl) {
                      <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover" />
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
                    <span class="text-xs font-semibold uppercase tracking-wider text-[#CFA041]">
                      {{ typeLabels[item.type] }} • {{ item.code }}
                    </span>
                    <h2 class="font-semibold text-[#1B2430] text-base mt-1 line-clamp-1">{{ item.title }}</h2>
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
        }
      </main>

      <footer class="bg-[#1B2430] text-slate-400 py-6 text-center text-xs">
        © 2026 CorretorPro • Portal de Imóveis
      </footer>
    </div>
  `,
})
export class PublicPortalComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);

  private brokerId = '';

  readonly portal = signal<PublicPortal | null>(null);
  readonly properties = signal<PropertySummary[]>([]);
  readonly totalElements = signal(0);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  search = '';
  purpose: PropertyPurpose | '' = '';
  type: PropertyType | '' = '';

  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;
  readonly typeEntries = Object.entries(PROPERTY_TYPE_LABELS);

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
        size: 30,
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
