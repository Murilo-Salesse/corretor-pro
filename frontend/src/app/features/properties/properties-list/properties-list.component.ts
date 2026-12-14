import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  PROPERTY_PURPOSE_LABELS,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  PropertyPurpose,
  PropertyStatus,
  PropertySummary,
  PropertyType,
} from '../../../core/models/property.models';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { PropertyService } from '../../../core/services/property.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { AppSelectComponent, SelectOption } from '../../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-properties-list',
  standalone: true,
  imports: [FormsModule, RouterLink, CurrencyPipe, AppSelectComponent],
  template: `
    <div class="space-y-6 animate-fade-up">
      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Meus Imóveis</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">{{ totalElements() }} imóvel(is) encontrado(s)</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          @if (auth.broker(); as broker) {
            <button
              type="button"
              (click)="copyPortalLink(broker.slug || broker.id)"
              class="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {{ portalCopied() ? '✓ Link do portal copiado!' : 'Copiar link do portal' }}
            </button>
            <a
              [routerLink]="['/corretor', broker.slug || broker.id]"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-slate-300 bg-white hover:border-[#CFA041] text-slate-700 text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Ver portal ↗
            </a>
          }
          <a
            routerLink="/properties/new"
            class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Novo Imóvel
          </a>
        </div>
      </div>

      <!-- Filter Bar (classic real-estate style) -->
      <form (ngSubmit)="loadProperties()" class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div class="lg:col-span-4">
            <input
              type="text"
              [(ngModel)]="search"
              name="search"
              placeholder="Código, título, bairro ou cidade..."
              class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-[#CFA041]"
            />
          </div>

          <div class="lg:col-span-2">
            <app-select [(ngModel)]="purpose" name="purpose" [options]="purposeOptions" placeholder="- Finalidade -" />
          </div>

          <div class="lg:col-span-2">
            <app-select [(ngModel)]="type" name="type" [options]="typeOptions" placeholder="- Tipo -" />
          </div>

          <div class="lg:col-span-2">
            <app-select [(ngModel)]="status" name="status" [options]="statusOptions" placeholder="- Status -" />
          </div>

          <div class="lg:col-span-2 flex gap-2">
            <button
              type="submit"
              class="flex-1 h-10 px-4 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Buscar
            </button>
            @if (search || purpose || type || status) {
              <button
                type="button"
                (click)="clearFilters()"
                title="Limpar filtros"
                class="h-10 px-3 rounded-sm border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs cursor-pointer"
              >
                ✕
              </button>
            }
          </div>
        </div>
      </form>

      <!-- Loading -->
      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (n of [1, 2, 3]; track n) {
            <div class="bg-white border border-slate-200 rounded-sm overflow-hidden animate-pulse">
              <div class="h-52 bg-slate-200"></div>
              <div class="p-4 space-y-3">
                <div class="h-4 bg-slate-200 rounded w-3/4"></div>
                <div class="h-3 bg-slate-200 rounded w-1/2"></div>
              </div>
            </div>
          }
        </div>
      } @else if (properties().length === 0) {
        <!-- Empty State -->
        <div class="bg-white border border-slate-200 rounded-sm p-12 text-center space-y-3">
          <div class="w-12 h-12 rounded-sm bg-[#1B2430] text-[#CFA041] mx-auto flex items-center justify-center">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
            </svg>
          </div>
          <h3 class="text-lg font-medium text-[#1B2430]">Nenhum imóvel encontrado</h3>
          <p class="text-sm text-slate-500 max-w-md mx-auto">
            Cadastre seu primeiro imóvel para começar a gerenciar sua carteira e gerar links para o WhatsApp.
          </p>
          <div class="pt-2">
            <a
              routerLink="/properties/new"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Cadastrar Imóvel
            </a>
          </div>
        </div>
      } @else {
        <!-- Property Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (item of properties(); track item.id) {
            <article class="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <!-- Image + Overlays -->
              <div class="relative h-52 bg-slate-200 overflow-hidden">
                @if (item.coverPhotoUrl) {
                  <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover" />
                } @else {
                  <div class="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400">
                    <svg class="w-10 h-10 mb-1" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5M5 9.5V20h14V9.5"/>
                    </svg>
                    <span class="text-xs">Sem foto</span>
                  </div>
                }
                <div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent"></div>

                <!-- Top-right Purpose Badge -->
                <span class="absolute top-3 right-3 px-2.5 py-1 rounded-sm bg-[#1B2430]/90 text-white text-xs font-medium">
                  {{ purposeLabels[item.purpose] }}
                </span>

                <!-- Top-left Code -->
                <span class="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-white/90 text-[#1B2430] text-[11px] font-bold">
                  {{ item.code }}
                </span>

                <!-- Bottom-left Price -->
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

              <!-- Card Body -->
              <div class="p-4 flex-1 flex flex-col">
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <span class="text-xs font-medium text-[#CFA041] uppercase tracking-wider">
                    {{ typeLabels[item.type] }}
                  </span>
                  <span
                    class="px-2 py-0.5 rounded-sm text-[11px] font-semibold"
                    [class]="statusClass(item.status)"
                  >
                    {{ statusLabels[item.status] }}
                  </span>
                </div>

                <h3 class="font-semibold text-[#1B2430] text-base line-clamp-1">{{ item.title }}</h3>
                <p class="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {{ item.neighborhood ? item.neighborhood + ', ' : '' }}{{ item.city }} - {{ item.state }}
                </p>
                @if (item.brokerName && item.brokerName !== auth.broker()?.name) {
                  <div class="mt-1.5">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-sm bg-blue-50 text-blue-700 text-[11px] font-semibold">
                      Corretor: {{ item.brokerName }}
                    </span>
                  </div>
                }

                <!-- Features -->
                <div class="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600">
                  @if (item.bedrooms !== null) {
                    <span>{{ item.bedrooms }} dorm.</span>
                  }
                  @if (item.bathrooms !== null) {
                    <span>{{ item.bathrooms }} banh.</span>
                  }
                  @if (item.parkingSpaces !== null) {
                    <span>{{ item.parkingSpaces }} vaga(s)</span>
                  }
                  @if (item.totalArea !== null) {
                    <span>{{ item.totalArea }} m²</span>
                  }
                </div>

                <!-- Actions -->
                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  @if (item.status === 'AVAILABLE') {
                    <button
                      type="button"
                      (click)="copyPublicLink(item.id)"
                      class="text-xs font-semibold text-[#CFA041] hover:text-[#a87e2b] cursor-pointer"
                    >
                      {{ copiedId() === item.id ? '✓ Link copiado!' : 'Copiar link' }}
                    </button>
                  } @else {
                    <span class="text-xs text-slate-400">Indisponível</span>
                  }

                  <div class="flex items-center gap-3">
                    <a
                      [routerLink]="['/properties', item.id, 'edit']"
                      class="text-xs font-semibold text-[#1B2430] hover:text-[#CFA041]"
                    >
                      Editar
                    </a>
                    <button
                      type="button"
                      (click)="deleteProperty(item)"
                      class="text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
})
export class PropertiesListComponent implements OnInit {
  private readonly propertyService = inject(PropertyService);
  private readonly ui = inject(UiFeedbackService);
  readonly auth = inject(AuthService);

  readonly properties = signal<PropertySummary[]>([]);
  readonly totalElements = signal(0);
  readonly loading = signal(true);
  readonly copiedId = signal<string | null>(null);
  readonly portalCopied = signal(false);

  search = '';
  purpose: PropertyPurpose | '' = '';
  type: PropertyType | '' = '';
  status: PropertyStatus | '' = '';

  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;
  readonly purposeOptions: SelectOption[] = [
    { value: '', label: '- Finalidade -' },
    { value: 'SALE', label: 'Venda' },
    { value: 'RENT', label: 'Aluguel' },
    { value: 'SALE_AND_RENT', label: 'Venda e Aluguel' },
  ];
  readonly typeOptions: SelectOption[] = [
    { value: '', label: '- Tipo -' },
    ...(Object.entries(PROPERTY_TYPE_LABELS) as [PropertyType, string][]).map(([value, label]) => ({ value, label })),
  ];
  readonly statusOptions: SelectOption[] = [
    { value: '', label: '- Status -' },
    ...(Object.entries(PROPERTY_STATUS_LABELS) as [PropertyStatus, string][]).map(([value, label]) => ({ value, label })),
  ];
  readonly statusLabels = PROPERTY_STATUS_LABELS;
  readonly typeEntries = Object.entries(PROPERTY_TYPE_LABELS);
  readonly statusEntries = Object.entries(PROPERTY_STATUS_LABELS);

  ngOnInit(): void {
    this.loadProperties();
  }

  loadProperties(): void {
    this.loading.set(true);
    this.propertyService
      .list({
        search: this.search,
        purpose: this.purpose,
        type: this.type,
        status: this.status,
        size: 30,
      })
      .subscribe({
        next: (res) => {
          this.properties.set(res.content);
          this.totalElements.set(res.totalElements);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  clearFilters(): void {
    this.search = '';
    this.purpose = '';
    this.type = '';
    this.status = '';
    this.loadProperties();
  }

  copyPortalLink(brokerId: string): void {
    const url = `${window.location.origin}/corretor/${brokerId}`;
    navigator.clipboard.writeText(url);
    this.portalCopied.set(true);
    this.ui.success('Link do seu portal copiado!');
    setTimeout(() => this.portalCopied.set(false), 2000);
  }

  copyPublicLink(id: string): void {
    const url = `${environment.shareBaseUrl}/${id}`;
    navigator.clipboard.writeText(url);
    this.copiedId.set(id);
    this.ui.success('Link com prévia para WhatsApp copiado!');
    setTimeout(() => this.copiedId.set(null), 2000);
  }

  async deleteProperty(item: PropertySummary): Promise<void> {
    const confirmed = await this.ui.confirm({
      title: 'Excluir imóvel',
      message: `Tem certeza que deseja excluir "${item.title}" (${item.code})? Essa ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
      danger: true,
    });
    if (!confirmed) return;

    this.propertyService.delete(item.id).subscribe({
      next: () => {
        this.ui.success('Imóvel excluído com sucesso.');
        this.loadProperties();
      },
      error: () => this.ui.error('Não foi possível excluir o imóvel.'),
    });
  }

  statusClass(status: PropertyStatus): string {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'RESERVED':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'SOLD':
      case 'RENTED':
        return 'bg-slate-100 text-slate-700 border border-slate-200';
      default:
        return 'bg-red-50 text-red-700 border border-red-200';
    }
  }
}
