import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import {
  PROPERTY_PURPOSE_LABELS,
  PROPERTY_TYPE_LABELS,
  PublicProperty,
} from '../../../core/models/property.models';
import { LeadService } from '../../../core/services/lead.service';
import { PropertyService } from '../../../core/services/property.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { formatPhoneBR } from '../../../core/utils/phone-mask.util';

@Component({
  selector: 'app-public-property',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <!-- Header matching the broker's public portal -->
      <header class="bg-[#1B2430] text-white sticky top-0 z-40 shadow-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            @if (property(); as prop) {
              <a
                [routerLink]="['/corretor', prop.broker.slug || prop.broker.id]"
                class="flex items-center gap-2.5 bg-white px-3 py-1.5 rounded-sm hover:opacity-95 transition-opacity"
              >
                @if (prop.broker.logoUrl) {
                  <img [src]="prop.broker.logoUrl" [alt]="prop.broker.name" class="h-8 max-w-[130px] object-contain" />
                } @else {
                  <svg class="w-5 h-5" [style.color]="accentColor()" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
                  </svg>
                  <div class="leading-none">
                    <span class="block text-sm font-extrabold text-[#1B2430]">{{ prop.broker.name }}</span>
                    @if (prop.broker.creci) {
                      <span class="block text-[10px] font-semibold" [style.color]="accentColor()">CRECI {{ prop.broker.creci }}</span>
                    }
                  </div>
                }
              </a>

              <a
                [routerLink]="['/corretor', prop.broker.slug || prop.broker.id]"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-white/20 hover:bg-white/10 text-xs font-semibold uppercase tracking-wider text-white transition-colors"
              >
                ← Voltar
              </a>
            }
          </div>

          @if (property(); as prop) {
            <div class="flex items-center gap-3">
              <span class="hidden md:inline text-xs font-semibold uppercase tracking-wider" [style.color]="accentColor()">
                Ref. {{ prop.code }}
              </span>
              @if (whatsappBaseUrl(prop); as wa) {
                <a
                  [href]="wa"
                  target="_blank"
                  rel="noopener"
                  class="px-3.5 py-2 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  WhatsApp
                </a>
              }
            </div>
          }
        </div>
      </header>

      @if (loading()) {
        <div class="max-w-7xl w-full mx-auto px-4 py-16 text-center text-slate-500">Carregando imóvel...</div>
      } @else if (notFound()) {
        <div class="max-w-3xl w-full mx-auto px-4 py-16">
          <div class="bg-white border border-slate-200 rounded-sm p-12 text-center space-y-2">
            <h1 class="text-2xl font-light text-[#1B2430]">Imóvel não encontrado</h1>
            <p class="text-sm text-slate-500">Este imóvel pode ter sido vendido, alugado ou removido.</p>
          </div>
        </div>
      } @else if (property(); as prop) {
        <!-- Panoramic Photo Strip OR Satellite View -->
        <section class="relative w-full bg-slate-200">
          @if (heroMode() === 'satellite') {
            <div class="w-full h-72 sm:h-96 bg-slate-900">
              <iframe
                [src]="satelliteEmbedUrl(prop)"
                class="w-full h-full border-0"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          } @else if (prop.photos.length > 0) {
            <div class="grid grid-cols-1 md:grid-cols-3 gap-1 h-72 sm:h-96 overflow-hidden">
              @for (photo of prop.photos.slice(0, 3); track photo.id; let idx = $index) {
                <button
                  type="button"
                  (click)="openLightbox(idx)"
                  class="relative w-full h-full overflow-hidden group cursor-pointer"
                  [class.md:col-span-3]="prop.photos.length === 1"
                  [class.md:col-span-2]="prop.photos.length === 2 && idx === 0"
                >
                  <img
                    [src]="photo.url"
                    [alt]="photo.caption || prop.title"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </button>
              }
            </div>
          } @else {
            <div class="h-64 flex items-center justify-center text-slate-400 text-sm">
              Sem fotos cadastradas para este imóvel
            </div>
          }

          <!-- Raised badges (never clipped by the overlapping card) + Photos/Satellite toggle -->
          <div class="max-w-7xl mx-auto px-4 sm:px-6 relative">
            <div class="absolute bottom-10 left-4 sm:left-6 flex flex-wrap items-center gap-2 z-20">
              <span class="px-3 py-1 rounded-sm bg-[#1B2430]/95 text-white text-xs font-semibold uppercase tracking-wider shadow-sm">
                {{ purposeLabels[prop.purpose] }}
              </span>
              <button
                type="button"
                (click)="heroMode.set('photos')"
                class="px-3 py-1 rounded-sm text-xs font-semibold shadow-sm cursor-pointer transition-colors"
                [class]="heroMode() === 'photos' ? 'bg-white text-[#1B2430]' : 'bg-[#1B2430]/80 text-white hover:bg-[#1B2430]'"
              >
                📷 Fotos ({{ prop.photos.length }})
              </button>
              <button
                type="button"
                (click)="heroMode.set('satellite')"
                class="px-3 py-1 rounded-sm text-xs font-semibold shadow-sm cursor-pointer transition-colors"
                [class]="heroMode() === 'satellite' ? 'bg-white text-[#1B2430]' : 'bg-[#1B2430]/80 text-white hover:bg-[#1B2430]'"
              >
                🛰 Satélite
              </button>
            </div>
          </div>
        </section>

        <!-- Main Content + Sticky Sidebar -->
        <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 -mt-6 relative z-10 pb-16">
          <div class="grid lg:grid-cols-12 gap-6 items-start">
            <!-- Left Column -->
            <div class="lg:col-span-8 space-y-5">
              <!-- Title Card -->
              <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs">
                <span class="text-xs font-semibold uppercase tracking-wider" [style.color]="accentColor()">
                  {{ typeLabels[prop.type] }} • Ref. {{ prop.code }}
                </span>
                <h1 class="text-2xl sm:text-3xl font-semibold text-[#1B2430] mt-1">{{ prop.title }}</h1>
                <p class="text-sm text-slate-500 mt-1">
                  {{ prop.neighborhood ? prop.neighborhood + ' - ' : '' }}{{ prop.city }}/{{ prop.state }}
                </p>
              </div>

              <!-- Key Specs Card -->
              <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs">
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  @if (prop.bedrooms !== null) {
                    <div class="p-3 rounded-sm bg-[#F6F7F9]">
                      <div class="text-lg font-bold text-[#1B2430]">{{ prop.bedrooms }}</div>
                      <div class="text-xs text-slate-500">
                        Dormitório(s)@if (prop.suites) { ({{ prop.suites }} suíte) }
                      </div>
                    </div>
                  }
                  @if (prop.bathrooms !== null) {
                    <div class="p-3 rounded-sm bg-[#F6F7F9]">
                      <div class="text-lg font-bold text-[#1B2430]">{{ prop.bathrooms }}</div>
                      <div class="text-xs text-slate-500">Banheiro(s)</div>
                    </div>
                  }
                  @if (prop.parkingSpaces !== null) {
                    <div class="p-3 rounded-sm bg-[#F6F7F9]">
                      <div class="text-lg font-bold text-[#1B2430]">{{ prop.parkingSpaces }}</div>
                      <div class="text-xs text-slate-500">Vaga(s)</div>
                    </div>
                  }
                  @if (prop.totalArea !== null || prop.builtArea !== null) {
                    <div class="p-3 rounded-sm bg-[#F6F7F9]">
                      <div class="text-lg font-bold text-[#1B2430]">{{ prop.builtArea || prop.totalArea }} m²</div>
                      <div class="text-xs text-slate-500">{{ prop.builtArea ? 'Área Construída' : 'Área Total' }}</div>
                    </div>
                  }
                </div>

                @if (prop.furnished || prop.acceptsPets) {
                  <div class="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
                    @if (prop.furnished) {
                      <span class="px-3 py-1 rounded-sm bg-slate-100 text-slate-700 text-xs font-medium">✓ Mobiliado</span>
                    }
                    @if (prop.acceptsPets) {
                      <span class="px-3 py-1 rounded-sm bg-slate-100 text-slate-700 text-xs font-medium">✓ Aceita pets</span>
                    }
                  </div>
                }
              </div>

              <!-- Description Card -->
              @if (prop.description) {
                <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-3">
                  <h2 class="text-lg font-semibold text-[#1B2430]">Descrição do imóvel</h2>
                  <p class="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{{ prop.description }}</p>
                </div>
              }

              <!-- Amenities Card -->
              @if (prop.amenities && prop.amenities.length > 0) {
                <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
                  <h2 class="text-lg font-semibold text-[#1B2430]">Instalações e Diferenciais</h2>
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm text-slate-700">
                    @for (item of prop.amenities; track item) {
                      <div class="flex items-center gap-2">
                        <span class="font-bold" [style.color]="accentColor()">✓</span>
                        <span>{{ item }}</span>
                      </div>
                    }
                  </div>
                </div>
              }

              <!-- Nearby Places Card -->
              @if (prop.nearbyPlaces && prop.nearbyPlaces.length > 0) {
                <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
                  <h2 class="text-lg font-semibold text-[#1B2430]">Nas proximidades do imóvel</h2>
                  <div class="flex flex-wrap gap-2">
                    @for (place of prop.nearbyPlaces; track place) {
                      <span class="px-3 py-1.5 rounded-sm bg-[#F6F7F9] border border-slate-200 text-xs font-medium text-slate-700">
                        📍 {{ place }}
                      </span>
                    }
                  </div>
                </div>
              }

              <!-- Areas & Location -->
              <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <h2 class="text-lg font-semibold text-[#1B2430]">Áreas e Localização</h2>
                  <a
                    [href]="googleMapsUrl(prop)"
                    target="_blank"
                    rel="noopener"
                    class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    📍 Ver no Maps
                  </a>
                </div>
                <div class="grid sm:grid-cols-3 gap-4 text-sm">
                  @if (prop.totalArea !== null) {
                    <div class="p-3 border border-slate-100 rounded-sm">
                      <span class="block text-xs text-slate-500">Área Total</span>
                      <span class="font-semibold text-[#1B2430]">{{ prop.totalArea }} m²</span>
                    </div>
                  }
                  @if (prop.builtArea !== null) {
                    <div class="p-3 border border-slate-100 rounded-sm">
                      <span class="block text-xs text-slate-500">Área Construída</span>
                      <span class="font-semibold text-[#1B2430]">{{ prop.builtArea }} m²</span>
                    </div>
                  }
                  <div class="p-3 border border-slate-100 rounded-sm">
                    <span class="block text-xs text-slate-500">Localização</span>
                    <span class="font-semibold text-[#1B2430]">
                      {{ prop.neighborhood ? prop.neighborhood + ', ' : '' }}{{ prop.city }}/{{ prop.state }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Share Card -->
              <div class="bg-white border border-slate-200 rounded-sm p-6 shadow-xs space-y-3">
                <h2 class="text-lg font-semibold text-[#1B2430]">Gostou do imóvel?</h2>
                <p class="text-sm text-slate-500">Compartilhe este imóvel com alguém ou imprima a ficha.</p>
                <div class="flex flex-wrap gap-3 pt-1">
                  <a
                    [href]="shareWhatsappUrl(prop)"
                    target="_blank"
                    rel="noopener"
                    class="px-4 py-2 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    Compartilhar no WhatsApp
                  </a>
                  <button
                    type="button"
                    (click)="copyLink()"
                    class="px-4 py-2 rounded-sm border border-slate-300 hover:border-[#CFA041] text-slate-700 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    {{ copied() ? '✓ Link copiado!' : 'Copiar link' }}
                  </button>
                  <button
                    type="button"
                    (click)="printPage()"
                    class="px-4 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Imprimir
                  </button>
                </div>
              </div>
            </div>

            <!-- Right Sticky Sidebar: Price + Broker + Lead Form -->
            <aside class="lg:col-span-4 lg:sticky lg:top-20">
              <div class="bg-white border border-slate-200 border-t-4 rounded-sm p-6 shadow-md space-y-5" [style.border-top-color]="accentColor()">
                <!-- Price -->
                <div class="space-y-1 pb-4 border-b border-slate-100">
                  @if (prop.salePrice) {
                    <div class="text-2xl font-bold text-[#1B2430]">
                      {{ prop.salePrice | currency:'BRL':'symbol':'1.0-0' }}
                    </div>
                  }
                  @if (prop.rentPrice) {
                    <div class="text-xl font-bold text-[#1B2430]">
                      {{ prop.rentPrice | currency:'BRL':'symbol':'1.0-0' }} <span class="text-sm font-normal text-slate-500">/mês</span>
                    </div>
                  }
                  <div class="flex flex-wrap gap-3 text-xs text-slate-500 pt-1">
                    @if (prop.condoFee) { <span>Cond.: {{ prop.condoFee | currency:'BRL':'symbol':'1.0-0' }}</span> }
                    @if (prop.propertyTax) { <span>IPTU: {{ prop.propertyTax | currency:'BRL':'symbol':'1.0-0' }}/ano</span> }
                  </div>
                </div>

                <!-- Broker -->
                <div>
                  <div class="text-sm font-semibold text-[#1B2430]">{{ prop.broker.name }}</div>
                  @if (prop.broker.creci) {
                    <div class="text-xs text-slate-500">CRECI: {{ prop.broker.creci }}</div>
                  }
                  @if (prop.broker.phone) {
                    <div class="text-xs font-medium text-[#CFA041] mt-0.5">{{ prop.broker.phone }}</div>
                  }
                </div>

                <!-- Interest Form (captures lead in CRM + opens WhatsApp) -->
                @if (leadSent()) {
                  <div class="rounded-sm bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 space-y-2">
                    <div class="font-semibold">Mensagem enviada com sucesso!</div>
                    <p class="text-xs">O corretor recebeu seu contato e retornará em breve.</p>
                  </div>
                } @else {
                  <form [formGroup]="leadForm" (ngSubmit)="submitLead(prop)" class="space-y-3">
                    <div>
                      <label class="text-xs font-semibold text-slate-600">Nome *</label>
                      <input formControlName="name" placeholder="Seu nome" class="w-full h-10 px-3 mt-1 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-slate-600">Telefone / WhatsApp *</label>
                      <input formControlName="phone" (input)="onPhoneInput($event)" maxlength="15" placeholder="(18) 99999-9999" class="w-full h-10 px-3 mt-1 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-slate-600">E-mail</label>
                      <input type="email" formControlName="email" placeholder="seu@email.com" class="w-full h-10 px-3 mt-1 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-slate-600">Mensagem</label>
                      <textarea formControlName="message" rows="3" class="w-full p-2.5 mt-1 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"></textarea>
                    </div>

                    <label class="flex items-start gap-2 text-xs text-slate-500 cursor-pointer">
                      <input type="checkbox" formControlName="acceptedPrivacy" class="mt-0.5 accent-[#CFA041]" />
                      <span>
                        Concordo com a <a routerLink="/privacidade" target="_blank" class="underline text-[#1B2430]">Política de Privacidade</a>.
                      </span>
                    </label>

                    <button
                      type="submit"
                      [disabled]="sendingLead() || leadForm.invalid"
                      class="w-full py-2.5 rounded-sm bg-[#25D366] hover:bg-[#1fb858] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {{ sendingLead() ? 'Enviando...' : 'Enviar interesse' }}
                    </button>
                  </form>
                }
              </div>
            </aside>
          </div>
        </main>

        <!-- Lightbox Modal -->
        @if (lightboxIndex() !== null) {
          <div class="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" (click)="lightboxIndex.set(null)">
            <button
              type="button"
              (click)="lightboxIndex.set(null)"
              class="absolute top-4 right-5 text-white text-2xl font-bold cursor-pointer"
            >
              ✕
            </button>
            <img
              [src]="prop.photos[lightboxIndex()!].url"
              [alt]="prop.title"
              class="max-h-[85vh] max-w-[92vw] object-contain"
              (click)="$event.stopPropagation()"
            />
          </div>
        }

        <!-- Floating WhatsApp Button -->
        @if (whatsappBaseUrl(prop); as wa) {
          <a
            [href]="wa"
            target="_blank"
            rel="noopener"
            title="Falar no WhatsApp"
            class="fixed bottom-5 right-5 z-40 h-13 w-13 rounded-full bg-[#25D366] hover:bg-[#1fb858] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105"
          >
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.11.55 4.17 1.6 5.99L0 24l6.22-1.63a11.9 11.9 0 0 0 5.84 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.43zM12.07 21.84h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.69.97.99-3.6-.24-.37a9.86 9.86 0 0 1-1.52-5.3c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.44 9.88-9.93 9.88z"/>
            </svg>
          </a>
        }
      }
    </div>
  `,
})
export class PublicPropertyComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly titleService = inject(Title);
  private readonly propertyService = inject(PropertyService);
  private readonly leadService = inject(LeadService);
  private readonly ui = inject(UiFeedbackService);

  readonly property = signal<PublicProperty | null>(null);
  readonly heroMode = signal<'photos' | 'satellite'>('photos');
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly lightboxIndex = signal<number | null>(null);
  readonly copied = signal(false);
  readonly sendingLead = signal(false);
  readonly leadSent = signal(false);

  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;

  readonly leadForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    phone: ['', Validators.required],
    email: ['', Validators.email],
    message: ['Olá, estou interessado nesse imóvel que encontrei no portal. Aguardo seu retorno.'],
    acceptedPrivacy: [true, Validators.requiredTrue],
  });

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
        this.titleService.setTitle(`${prop.title} — ${prop.broker.name}`);
        this.loading.set(false);
      },
      error: () => {
        this.notFound.set(true);
        this.loading.set(false);
      },
    });
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneBR(input.value);
    input.value = formatted;
    this.leadForm.controls.phone.setValue(formatted, { emitEvent: false });
  }

  accentColor(): string {
    return this.property()?.broker?.primaryColor || '#CFA041';
  }

  googleMapsUrl(prop: PublicProperty): string {
    const query = [prop.street, prop.neighborhood, prop.city, prop.state, 'Brasil'].filter(Boolean).join(', ');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  satelliteEmbedUrl(prop: PublicProperty): SafeResourceUrl {
    const query = [prop.street, prop.neighborhood, prop.city, prop.state, 'Brasil'].filter(Boolean).join(', ');
    const url = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=k&z=18&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  openLightbox(index: number): void {
    this.lightboxIndex.set(index);
  }

  copyLink(): void {
    const id = this.property()?.id;
    const url = id ? `${environment.shareBaseUrl}/${id}` : window.location.href;
    navigator.clipboard.writeText(url);
    this.copied.set(true);
    this.ui.success('Link com prévia para WhatsApp copiado!');
    setTimeout(() => this.copied.set(false), 2000);
  }

  printPage(): void {
    window.print();
  }

  submitLead(prop: PublicProperty): void {
    if (this.leadForm.invalid || this.sendingLead()) return;
    this.sendingLead.set(true);

    const raw = this.leadForm.getRawValue();
    this.leadService
      .capturePublic(prop.id, {
        name: raw.name,
        phone: raw.phone,
        email: raw.email?.trim() || null,
        message: raw.message?.trim() || null,
      })
      .subscribe({
        next: () => {
          this.sendingLead.set(false);
          this.leadSent.set(true);
          this.ui.success('Interesse enviado! O corretor retornará em breve.');
        },
        error: () => {
          this.sendingLead.set(false);
          this.ui.error('Não foi possível enviar sua mensagem. Tente novamente.');
        },
      });
  }

  whatsappBaseUrl(prop: PublicProperty): string | null {
    const digits = prop.broker.phone?.replace(/\D/g, '');
    if (!digits) return null;
    const phone = digits.startsWith('55') ? digits : `55${digits}`;
    const text = encodeURIComponent(`Olá ${prop.broker.name}, tenho interesse no imóvel ${prop.title} (Ref. ${prop.code}).`);
    return `https://wa.me/${phone}?text=${text}`;
  }

  shareWhatsappUrl(prop: PublicProperty): string {
    const shareUrl = `${environment.shareBaseUrl}/${prop.id}`;
    const text = encodeURIComponent(`Olha esse imóvel: ${prop.title} - ${shareUrl}`);
    return `https://wa.me/?text=${text}`;
  }
}
