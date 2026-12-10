import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  PROPERTY_PURPOSE_LABELS,
  PROPERTY_TYPE_LABELS,
  PublicProperty,
} from '../../../core/models/property.models';
import { PropertyService } from '../../../core/services/property.service';

@Component({
  selector: 'app-public-property',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <header class="bg-[#1B2430] text-white shadow-sm">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2 bg-white px-3 py-1.5 rounded-sm">
            <svg class="w-5 h-5 text-[#CFA041]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
            </svg>
            <span class="text-sm font-extrabold text-[#1B2430]">CORRETOR<span class="text-[#CFA041]">PRO</span></span>
          </div>

          @if (property(); as prop) {
            <span class="text-xs font-semibold uppercase tracking-wider text-[#CFA041]">
              Cód. {{ prop.code }}
            </span>
          }
        </div>
      </header>

      <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        @if (loading()) {
          <div class="bg-white border border-slate-200 rounded-sm p-12 text-center text-slate-500">
            Carregando imóvel...
          </div>
        } @else if (notFound()) {
          <div class="bg-white border border-slate-200 rounded-sm p-12 text-center space-y-2">
            <h1 class="text-2xl font-light text-[#1B2430]">Imóvel não encontrado</h1>
            <p class="text-sm text-slate-500">Este imóvel pode ter sido vendido, alugado ou removido.</p>
          </div>
        } @else if (property(); as prop) {
          <div class="grid lg:grid-cols-12 gap-8 animate-fade-up">
            <!-- Left: Gallery + Details -->
            <div class="lg:col-span-8 space-y-6">
              <!-- Main Photo -->
              <div class="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs">
                <div class="relative h-72 sm:h-[420px] bg-slate-100">
                  @if (selectedPhoto()) {
                    <img [src]="selectedPhoto()!" [alt]="prop.title" class="w-full h-full object-cover" />
                  } @else {
                    <div class="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                      Sem fotos cadastradas
                    </div>
                  }
                  <span class="absolute top-4 right-4 px-3 py-1 rounded-sm bg-[#1B2430]/90 text-white text-xs font-semibold uppercase tracking-wider">
                    {{ purposeLabels[prop.purpose] }}
                  </span>
                </div>

                @if (prop.photos.length > 1) {
                  <div class="p-3 flex gap-2 overflow-x-auto border-t border-slate-100">
                    @for (photo of prop.photos; track photo.id) {
                      <button
                        type="button"
                        (click)="selectedPhoto.set(photo.url)"
                        class="h-16 w-24 shrink-0 rounded-sm overflow-hidden border-2 transition-colors cursor-pointer"
                        [class]="selectedPhoto() === photo.url ? 'border-[#CFA041]' : 'border-transparent'"
                      >
                        <img [src]="photo.url" [alt]="photo.caption || 'Foto'" class="w-full h-full object-cover" />
                      </button>
                    }
                  </div>
                }
              </div>

              <!-- Title & Features -->
              <div class="bg-white border border-slate-200 rounded-sm p-6 space-y-5 shadow-xs">
                <div>
                  <span class="text-xs font-semibold uppercase tracking-wider text-[#CFA041]">
                    {{ typeLabels[prop.type] }}
                  </span>
                  <h1 class="text-2xl sm:text-3xl font-semibold text-[#1B2430] mt-1">{{ prop.title }}</h1>
                  <p class="text-sm text-slate-500 mt-1">
                    {{ prop.neighborhood ? prop.neighborhood + ', ' : '' }}{{ prop.city }} - {{ prop.state }}
                  </p>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-slate-100 text-center">
                  @if (prop.bedrooms !== null) {
                    <div class="p-2 bg-[#F6F7F9] rounded-sm">
                      <div class="text-lg font-semibold text-[#1B2430]">{{ prop.bedrooms }}</div>
                      <div class="text-xs text-slate-500">Quartos</div>
                    </div>
                  }
                  @if (prop.bathrooms !== null) {
                    <div class="p-2 bg-[#F6F7F9] rounded-sm">
                      <div class="text-lg font-semibold text-[#1B2430]">{{ prop.bathrooms }}</div>
                      <div class="text-xs text-slate-500">Banheiros</div>
                    </div>
                  }
                  @if (prop.parkingSpaces !== null) {
                    <div class="p-2 bg-[#F6F7F9] rounded-sm">
                      <div class="text-lg font-semibold text-[#1B2430]">{{ prop.parkingSpaces }}</div>
                      <div class="text-xs text-slate-500">Vagas</div>
                    </div>
                  }
                  @if (prop.totalArea !== null) {
                    <div class="p-2 bg-[#F6F7F9] rounded-sm">
                      <div class="text-lg font-semibold text-[#1B2430]">{{ prop.totalArea }} m²</div>
                      <div class="text-xs text-slate-500">Área Total</div>
                    </div>
                  }
                </div>

                @if (prop.description) {
                  <div>
                    <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430] mb-2">Descrição</h2>
                    <p class="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{{ prop.description }}</p>
                  </div>
                }
              </div>
            </div>

            <!-- Right: Price + Broker Contact Card -->
            <div class="lg:col-span-4 space-y-6">
              <div class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 shadow-xs space-y-5 sticky top-6">
                <div class="space-y-2">
                  @if (prop.salePrice) {
                    <div>
                      <span class="text-xs uppercase tracking-wider text-slate-500">Valor de Venda</span>
                      <div class="text-2xl font-bold text-[#1B2430]">
                        {{ prop.salePrice | currency:'BRL':'symbol':'1.0-0' }}
                      </div>
                    </div>
                  }
                  @if (prop.rentPrice) {
                    <div>
                      <span class="text-xs uppercase tracking-wider text-slate-500">Aluguel</span>
                      <div class="text-xl font-bold text-[#1B2430]">
                        {{ prop.rentPrice | currency:'BRL':'symbol':'1.0-0' }} <span class="text-sm font-normal text-slate-500">/mês</span>
                      </div>
                    </div>
                  }
                  @if (prop.condoFee) {
                    <div class="text-xs text-slate-500">Condomínio: {{ prop.condoFee | currency:'BRL':'symbol':'1.0-0' }}</div>
                  }
                  @if (prop.propertyTax) {
                    <div class="text-xs text-slate-500">IPTU (anual): {{ prop.propertyTax | currency:'BRL':'symbol':'1.0-0' }}</div>
                  }
                </div>

                <div class="pt-4 border-t border-slate-100 space-y-3">
                  <div>
                    <div class="text-xs uppercase tracking-wider text-slate-500">Corretor responsável</div>
                    <div class="text-base font-semibold text-[#1B2430] mt-0.5">{{ prop.broker.name }}</div>
                    @if (prop.broker.creci) {
                      <div class="text-xs text-slate-500">CRECI: {{ prop.broker.creci }}</div>
                    }
                  </div>

                  @if (whatsappUrl(prop); as waUrl) {
                    <a
                      [href]="waUrl"
                      target="_blank"
                      rel="noopener"
                      class="w-full inline-flex items-center justify-center gap-2 py-3 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white text-sm font-semibold transition-colors"
                    >
                      Falar no WhatsApp
                    </a>
                  }
                </div>
              </div>
            </div>
          </div>
        }
      </main>
    </div>
  `,
})
export class PublicPropertyComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);

  readonly property = signal<PublicProperty | null>(null);
  readonly selectedPhoto = signal<string | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);

  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.propertyService.getPublicById(id).subscribe({
      next: (prop) => {
        this.property.set(prop);
        const cover = prop.photos.find((p) => p.cover) ?? prop.photos[0];
        this.selectedPhoto.set(cover?.url ?? null);
        this.loading.set(false);
      },
      error: () => {
        this.notFound.set(true);
        this.loading.set(false);
      },
    });
  }

  whatsappUrl(prop: PublicProperty): string | null {
    const digits = prop.broker.phone?.replace(/\D/g, '');
    if (!digits) return null;
    const phone = digits.startsWith('55') ? digits : `55${digits}`;
    const text = encodeURIComponent(`Olá ${prop.broker.name}, tenho interesse no imóvel ${prop.title} (Cód. ${prop.code}).`);
    return `https://wa.me/${phone}?text=${text}`;
  }
}
