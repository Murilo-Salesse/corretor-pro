import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProblemDetail } from '../../../core/models/auth.models';
import {
  NEARBY_PLACES,
  PROPERTY_AMENITIES,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  PropertyPhoto,
  PropertyPurpose,
  PropertyRequest,
  PropertyStatus,
  PropertyType,
} from '../../../core/models/property.models';
import { AuthService } from '../../../core/services/auth.service';
import { PropertyService } from '../../../core/services/property.service';
import { TeamMember, TeamService } from '../../../core/services/team.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { UploadService } from '../../../core/services/upload.service';
import { AppSelectComponent, SelectOption } from '../../../shared/components/app-select/app-select.component';

interface ViaCepResponse {
  cep?: string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
}

@Component({
  selector: 'app-property-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, RouterLink, AppSelectComponent],
  template: `
    <div class="max-w-6xl mx-auto space-y-6 animate-fade-up">
      <div class="flex items-center justify-between gap-4">
        <div>
          <a routerLink="/properties" class="text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-[#CFA041]">
            ← Voltar para imóveis
          </a>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430] mt-1">
            {{ isEdit() ? 'Editar Imóvel' : 'Novo Imóvel' }}
          </h1>
          <div class="w-12 h-[2px] bg-[#CFA041] mt-1.5"></div>
        </div>

        @if (isEdit() && propertyId()) {
          <a
            [routerLink]="['/p', propertyId()]"
            target="_blank"
            class="px-4 py-2 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Ver página pública
          </a>
        }
      </div>

      @if (missingRequiredProfileFields().length > 0) {
        <div class="rounded-sm bg-amber-50 border border-amber-300 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="text-xs text-amber-900 space-y-0.5">
            <div class="font-bold uppercase tracking-wider">Perfil incompleto</div>
            <p>
              Para publicar imóveis no portal público, complete primeiro:
              <strong>{{ missingRequiredProfileFields().join(' e ') }}</strong> no seu perfil (assim os clientes conseguem falar com você).
            </p>
          </div>
          <a
            routerLink="/profile"
            class="shrink-0 px-4 py-2 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold uppercase tracking-wider text-center"
          >
            Preencher Perfil →
          </a>
        </div>
      }

      @if (errorMessage()) {
        <div class="rounded-sm bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {{ errorMessage() }}
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="bg-white border border-slate-200 rounded-sm shadow-xs p-6 sm:p-8 space-y-8">
        <!-- Dados principais -->
        <section class="space-y-4">
          <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430] border-b border-slate-100 pb-2">
            Informações Principais
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div class="md:col-span-3 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Código (opcional)</label>
              <input formControlName="code" placeholder="Auto" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>

            <div class="md:col-span-9 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Título *</label>
              <input formControlName="title" placeholder="Ex: Apartamento 3 dormitórios no Centro" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              @if (form.controls.title.touched && form.controls.title.invalid) {
                <p class="text-xs text-red-600">Informe o título do imóvel.</p>
              }
            </div>

            <div class="md:col-span-4 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Tipo *</label>
              <app-select formControlName="type" [options]="typeOptions" placeholder="Selecione..." />
            </div>

            <div class="md:col-span-4 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Finalidade *</label>
              <app-select formControlName="purpose" [options]="purposeOptions" placeholder="Selecione..." />
            </div>

            <div class="md:col-span-4 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Status</label>
              <app-select formControlName="status" [options]="statusOptions" placeholder="Selecione..." />
            </div>

            @if (isAgencyOwner()) {
              <div class="md:col-span-12 space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Atribuir a um corretor da equipe (opcional — os dados dele aparecerão no portal público deste imóvel)</label>
                <app-select formControlName="assignedBrokerId" [options]="teamOptions()" placeholder="Imobiliária (padrão)" />
              </div>
            }

            <div class="md:col-span-12 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <label class="text-xs font-semibold uppercase text-slate-600">Descrição</label>
                @if (isEssential()) {
                  <button
                    type="button"
                    (click)="ui.openUpgradeModal('a geração de descrição com IA')"
                    class="px-3 py-1 rounded-sm bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    🔒 IA • Melhorar plano
                  </button>
                } @else {
                  <button
                    type="button"
                    (click)="generateDescription()"
                    [disabled]="generatingDesc()"
                    class="px-3 py-1 rounded-sm bg-[#1B2430] hover:bg-slate-800 disabled:opacity-50 text-[#CFA041] text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    {{ generatingDesc() ? 'Gerando...' : '✦ Gerar descrição com IA' }}
                  </button>
                }
              </div>
              <textarea formControlName="description" rows="4" placeholder="Detalhes do imóvel, diferenciais, proximidades..." class="w-full p-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"></textarea>
            </div>
          </div>
        </section>

        <!-- Valores (Collapsible, 2 per row) -->
        <section class="border border-slate-200 rounded-sm overflow-hidden">
          <button
            type="button"
            (click)="pricesOpen.set(!pricesOpen())"
            class="w-full px-5 py-3.5 bg-[#F6F7F9] hover:bg-slate-100 flex items-center justify-between text-left transition-colors cursor-pointer"
          >
            <span class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Valores (R$)</span>
            <svg
              class="w-4 h-4 text-slate-500 transition-transform duration-200"
              [class.rotate-180]="pricesOpen()"
              fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"
            >
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>

          @if (pricesOpen()) {
            <div class="p-5 grid grid-cols-1 md:grid-cols-2 gap-5 bg-white">
              @if (isForSale()) {
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Valor de Venda (R$) *</label>
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">R$</span>
                    <input
                      type="text"
                      inputmode="numeric"
                      [value]="salePriceDisplay()"
                      (input)="onCurrencyInput($event, 'salePrice')"
                      placeholder="650.000,00"
                      class="w-full h-11 pl-10 pr-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                    />
                  </div>
                </div>
              }

              @if (isForRent()) {
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Valor de Aluguel (R$) *</label>
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">R$</span>
                    <input
                      type="text"
                      inputmode="numeric"
                      [value]="rentPriceDisplay()"
                      (input)="onCurrencyInput($event, 'rentPrice')"
                      placeholder="2.500,00"
                      class="w-full h-11 pl-10 pr-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                    />
                  </div>
                </div>
              }

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Condomínio (R$)</label>
                <div class="relative">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">R$</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    [value]="condoFeeDisplay()"
                    (input)="onCurrencyInput($event, 'condoFee')"
                    placeholder="450,00"
                    class="w-full h-11 pl-10 pr-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                  />
                </div>
              </div>

              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">IPTU Anual (R$)</label>
                <div class="relative">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">R$</span>
                  <input
                    type="text"
                    inputmode="numeric"
                    [value]="propertyTaxDisplay()"
                    (input)="onCurrencyInput($event, 'propertyTax')"
                    placeholder="1.800,00"
                    class="w-full h-11 pl-10 pr-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                  />
                </div>
              </div>
            </div>
          }
        </section>

        <!-- Características (Collapsible, 2 per row) -->
        <section class="border border-slate-200 rounded-sm overflow-hidden">
          <button
            type="button"
            (click)="featuresOpen.set(!featuresOpen())"
            class="w-full px-5 py-3.5 bg-[#F6F7F9] hover:bg-slate-100 flex items-center justify-between text-left transition-colors cursor-pointer"
          >
            <span class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Características</span>
            <svg
              class="w-4 h-4 text-slate-500 transition-transform duration-200"
              [class.rotate-180]="featuresOpen()"
              fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"
            >
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>

          @if (featuresOpen()) {
            <div class="p-5 space-y-5 bg-white">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Quartos</label>
                  <input type="text" inputmode="numeric" formControlName="bedrooms" (input)="onlyDigits($event, 'bedrooms')" placeholder="Ex: 3" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Suítes</label>
                  <input type="text" inputmode="numeric" formControlName="suites" (input)="onlyDigits($event, 'suites')" placeholder="Ex: 1" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Banheiros</label>
                  <input type="text" inputmode="numeric" formControlName="bathrooms" (input)="onlyDigits($event, 'bathrooms')" placeholder="Ex: 2" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Vagas de Garagem</label>
                  <input type="text" inputmode="numeric" formControlName="parkingSpaces" (input)="onlyDigits($event, 'parkingSpaces')" placeholder="Ex: 2" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Área Total (m²)</label>
                  <input type="text" inputmode="decimal" formControlName="totalArea" (input)="onlyDecimal($event, 'totalArea')" placeholder="Ex: 180" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Área Construída (m²)</label>
                  <input type="text" inputmode="decimal" formControlName="builtArea" (input)="onlyDecimal($event, 'builtArea')" placeholder="Ex: 145" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                </div>
              </div>

              <div class="flex flex-wrap gap-6 pt-1">
                <label class="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input type="checkbox" formControlName="furnished" class="accent-[#CFA041] w-4 h-4" />
                  Mobiliado
                </label>
                <label class="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input type="checkbox" formControlName="acceptsPets" class="accent-[#CFA041] w-4 h-4" />
                  Aceita pets
                </label>
              </div>

              <!-- Quick-toggle Amenities -->
              <div class="pt-3 border-t border-slate-100 space-y-2">
                <label class="text-xs font-semibold uppercase text-slate-600">Instalações / Diferenciais</label>
                <div class="flex flex-wrap gap-2">
                  @for (item of amenityOptions; track item) {
                    <button
                      type="button"
                      (click)="toggleAmenity(item)"
                      class="px-3 py-1.5 rounded-sm text-xs font-medium border transition-colors cursor-pointer"
                      [class]="selectedAmenities().includes(item)
                        ? 'bg-[#1B2430] text-[#CFA041] border-[#1B2430]'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-[#CFA041]'"
                    >
                      {{ selectedAmenities().includes(item) ? '✓ ' : '+ ' }}{{ item }}
                    </button>
                  }
                </div>
              </div>

              <!-- Quick-toggle Nearby Places -->
              <div class="pt-3 border-t border-slate-100 space-y-2">
                <label class="text-xs font-semibold uppercase text-slate-600">Nas proximidades do imóvel</label>
                <div class="flex flex-wrap gap-2">
                  @for (place of nearbyOptions; track place) {
                    <button
                      type="button"
                      (click)="toggleNearby(place)"
                      class="px-3 py-1.5 rounded-sm text-xs font-medium border transition-colors cursor-pointer"
                      [class]="selectedNearby().includes(place)
                        ? 'bg-[#CFA041] text-white border-[#CFA041]'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-[#CFA041]'"
                    >
                      {{ selectedNearby().includes(place) ? '✓ ' : '+ ' }}{{ place }}
                    </button>
                  }
                </div>
              </div>
            </div>
          }
        </section>

        <!-- Endereço + ViaCEP -->
        <section class="space-y-4">
          <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430] border-b border-slate-100 pb-2">
            Endereço
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div class="md:col-span-3 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">CEP</label>
              <div class="relative">
                <input
                  type="text"
                  inputmode="numeric"
                  formControlName="zipCode"
                  (input)="onCepInput($event)"
                  maxlength="9"
                  placeholder="00000-000"
                  class="w-full h-11 px-3 pr-9 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                />
                @if (cepLoading()) {
                  <span class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-[#CFA041] border-t-transparent rounded-full animate-spin"></span>
                }
              </div>
              @if (cepError()) {
                <p class="text-xs text-red-600">{{ cepError() }}</p>
              }
            </div>
            <div class="md:col-span-7 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Rua / Logradouro</label>
              <input formControlName="street" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>
            <div class="md:col-span-2 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Número</label>
              <input formControlName="number" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>
            <div class="md:col-span-4 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Bairro</label>
              <input formControlName="neighborhood" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>
            <div class="md:col-span-6 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Cidade *</label>
              <input formControlName="city" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              @if (form.controls.city.touched && form.controls.city.invalid) {
                <p class="text-xs text-red-600">Informe a cidade.</p>
              }
            </div>
            <div class="md:col-span-2 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">UF *</label>
              <input formControlName="state" (input)="onlyLettersUf($event)" maxlength="2" placeholder="SP" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm uppercase focus:outline-none focus:border-[#CFA041]" />
              @if (form.controls.state.touched && form.controls.state.invalid) {
                <p class="text-xs text-red-600">2 letras (ex: SP).</p>
              }
            </div>

            <!-- Latitude & Longitude (auto-filled after CEP or manual) -->
            @if (cepLookedUp() || isEdit() || form.controls.latitude.value || form.controls.longitude.value) {
              <div class="md:col-span-12 pt-2 border-t border-slate-100 space-y-3">
                @if (geoLoading()) {
                  <p class="text-xs text-slate-500">Buscando coordenadas (Latitude / Longitude) para o mapa e locais próximos...</p>
                } @else if (!form.controls.latitude.value || !form.controls.longitude.value) {
                  <div class="rounded-sm bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 space-y-1">
                    <div class="font-semibold">Coordenadas não localizadas automaticamente</div>
                    <p>
                      Sem <strong>Latitude</strong> e <strong>Longitude</strong>, o mapa e os <strong>locais próximos ao imóvel</strong> não serão exibidos no portal público. Você pode preencher manualmente abaixo (clique com o botão direito no endereço no Google Maps para copiar).
                    </p>
                  </div>
                }

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-slate-600">Latitude (opcional)</label>
                    <input formControlName="latitude" placeholder="Ex: -21.2886" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                  </div>
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-slate-600">Longitude (opcional)</label>
                    <input formControlName="longitude" placeholder="Ex: -50.3401" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                  </div>
                </div>
              </div>
            }
          </div>
        </section>

        <!-- Submit -->
        <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <a routerLink="/properties" class="px-5 py-2.5 rounded-sm border border-slate-300 text-slate-700 text-xs font-semibold uppercase tracking-wider hover:bg-slate-50">
            Cancelar
          </a>
          <button
            type="submit"
            [disabled]="saving() || form.invalid"
            class="px-6 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            {{ saving() ? 'Salvando...' : (isEdit() ? 'Salvar Alterações' : 'Cadastrar Imóvel') }}
          </button>
        </div>
      </form>

      <!-- Photos Manager (available when editing) -->
      @if (isEdit() && propertyId()) {
        <section class="bg-white border border-slate-200 rounded-sm shadow-xs p-6 sm:p-8 space-y-5">
          <div>
            <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Fotos do Imóvel</h2>
            <p class="text-xs text-slate-500 mt-0.5">Envie fotos direto do celular/computador ou cole uma URL de imagem.</p>
          </div>

          <div class="flex flex-col sm:flex-row gap-3">
            <label class="h-10 px-4 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center cursor-pointer shrink-0">
              {{ uploadingPhoto() ? 'Enviando...' : '↑ Enviar foto' }}
              <input type="file" accept="image/*" class="hidden" (change)="onPhotoFileSelected($event)" />
            </label>
            <input type="url" [(ngModel)]="newPhotoUrl" placeholder="Ou cole uma URL https://..." class="flex-1 h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            <input type="text" [(ngModel)]="newPhotoCaption" placeholder="Legenda (opcional)" class="sm:w-44 h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            <button
              type="button"
              (click)="addPhoto()"
              [disabled]="!newPhotoUrl.trim()"
              class="h-10 px-5 rounded-sm bg-[#1B2430] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Adicionar
            </button>
          </div>

          @if (photos().length > 0) {
            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              @for (photo of photos(); track photo.id) {
                <div class="border border-slate-200 rounded-sm overflow-hidden">
                  <div class="relative h-32 bg-slate-100">
                    <img [src]="photo.url" [alt]="photo.caption || 'Foto'" class="w-full h-full object-cover" />
                    @if (photo.cover) {
                      <span class="absolute top-2 left-2 px-2 py-0.5 rounded-sm bg-[#CFA041] text-white text-[10px] font-bold uppercase">
                        Capa
                      </span>
                    }
                  </div>
                  <div class="p-2 flex items-center justify-between text-xs">
                    @if (!photo.cover) {
                      <button type="button" (click)="setCover(photo.id)" class="text-[#1B2430] hover:text-[#CFA041] font-medium cursor-pointer">
                        Definir capa
                      </button>
                    } @else {
                      <span class="text-slate-400">Capa atual</span>
                    }
                    <button type="button" (click)="removePhoto(photo.id)" class="text-red-600 hover:text-red-700 cursor-pointer">
                      Remover
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </section>
      }
    </div>
  `,
})
export class PropertyFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly propertyService = inject(PropertyService);
  private readonly uploadService = inject(UploadService);
  private readonly auth = inject(AuthService);
  readonly ui = inject(UiFeedbackService);

  isEssential(): boolean {
    return this.auth.broker()?.plan === 'ESSENTIAL';
  }

  readonly propertyId = signal<string | null>(null);
  readonly isEdit = signal(false);
  readonly saving = signal(false);
  readonly uploadingPhoto = signal(false);
  readonly generatingDesc = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly photos = signal<PropertyPhoto[]>([]);

  readonly pricesOpen = signal(true);
  readonly featuresOpen = signal(true);
  readonly cepLoading = signal(false);
  readonly cepError = signal<string | null>(null);
  readonly cepLookedUp = signal(false);
  readonly geoLoading = signal(false);

  readonly salePriceDisplay = signal('');
  readonly rentPriceDisplay = signal('');
  readonly condoFeeDisplay = signal('');
  readonly propertyTaxDisplay = signal('');

  newPhotoUrl = '';
  newPhotoCaption = '';

  readonly typeEntries = Object.entries(PROPERTY_TYPE_LABELS);
  readonly statusEntries = Object.entries(PROPERTY_STATUS_LABELS);
  readonly amenityOptions = PROPERTY_AMENITIES;
  readonly nearbyOptions = NEARBY_PLACES;
  readonly selectedAmenities = signal<string[]>([]);
  readonly selectedNearby = signal<string[]>([]);

  readonly form = this.fb.group({
    code: [''],
    title: ['', [Validators.required, Validators.maxLength(150)]],
    description: [''],
    type: ['HOUSE' as PropertyType, Validators.required],
    purpose: ['SALE' as PropertyPurpose, Validators.required],
    status: ['AVAILABLE' as PropertyStatus],
    assignedBrokerId: [''],
    salePrice: [null as number | null],
    rentPrice: [null as number | null],
    condoFee: [null as number | null],
    propertyTax: [null as number | null],
    bedrooms: [''],
    suites: [''],
    bathrooms: [''],
    parkingSpaces: [''],
    totalArea: [''],
    builtArea: [''],
    furnished: [false],
    acceptsPets: [false],
    zipCode: [''],
    street: [''],
    number: [''],
    complement: [''],
    neighborhood: [''],
    city: ['', Validators.required],
    state: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{2}$/)]],
    latitude: [''],
    longitude: [''],
  });

  readonly typeOptions: SelectOption[] = (Object.entries(PROPERTY_TYPE_LABELS) as [PropertyType, string][]).map(([value, label]) => ({ value, label }));
  readonly statusOptions: SelectOption[] = (Object.entries(PROPERTY_STATUS_LABELS) as [PropertyStatus, string][]).map(([value, label]) => ({ value, label }));
  readonly purposeOptions: SelectOption[] = [
    { value: 'SALE', label: 'Venda' },
    { value: 'RENT', label: 'Aluguel' },
    { value: 'SALE_AND_RENT', label: 'Venda e Aluguel' },
  ];

  private readonly teamService = inject(TeamService);
  readonly teamMembers = signal<TeamMember[]>([]);
  readonly teamOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Imobiliária (padrão)' },
    ...this.teamMembers().filter((m) => m.active).map((m) => ({ value: m.id, label: m.name })),
  ]);

  isAgencyOwner(): boolean {
    const b = this.auth.broker();
    return !!b && !b.agencyId && (b.plan === 'ENTERPRISE' || b.role === 'ADMIN');
  }

  missingRequiredProfileFields(): string[] {
    const b = this.auth.broker();
    if (!b || this.auth.isAdmin()) return [];
    const missing: string[] = [];
    if (!b.phone) missing.push('WhatsApp');
    if (!b.city || !b.state) missing.push('Cidade/UF');
    return missing;
  }

  ngOnInit(): void {
    if (this.isAgencyOwner()) {
      this.teamService.list().subscribe((list) => this.teamMembers.set(list));
    }
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.propertyId.set(id);
      this.isEdit.set(true);
      this.loadProperty(id);
    }
  }

  isForSale(): boolean {
    const p = this.form.controls.purpose.value;
    return p === 'SALE' || p === 'SALE_AND_RENT';
  }

  isForRent(): boolean {
    const p = this.form.controls.purpose.value;
    return p === 'RENT' || p === 'SALE_AND_RENT';
  }

  onCurrencyInput(event: Event, field: 'salePrice' | 'rentPrice' | 'condoFee' | 'propertyTax'): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '');
    if (!digits) {
      this.setCurrencyDisplay(field, '');
      this.form.controls[field].setValue(null);
      return;
    }
    const numericValue = Number(digits) / 100;
    const formatted = this.formatBrl(numericValue);
    this.setCurrencyDisplay(field, formatted);
    input.value = formatted;
    this.form.controls[field].setValue(numericValue);
  }

  onlyDigits(event: Event, field: 'bedrooms' | 'suites' | 'bathrooms' | 'parkingSpaces'): void {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/\D/g, '');
    input.value = cleaned;
    this.form.controls[field].setValue(cleaned, { emitEvent: false });
  }

  onlyDecimal(event: Event, field: 'totalArea' | 'builtArea'): void {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/[^0-9.,]/g, '');
    input.value = cleaned;
    this.form.controls[field].setValue(cleaned, { emitEvent: false });
  }

  onlyLettersUf(event: Event): void {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2);
    input.value = cleaned;
    this.form.controls.state.setValue(cleaned, { emitEvent: false });
  }

  onCepInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 8);
    const formatted = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    input.value = formatted;
    this.form.controls.zipCode.setValue(formatted, { emitEvent: false });
    this.cepError.set(null);

    if (digits.length === 8) {
      this.lookupCep(digits);
    }
  }

  private lookupCep(digits: string): void {
    this.cepLoading.set(true);
    this.cepError.set(null);

    // 1) Try AwesomeAPI CEP first (returns street, neighborhood, city, state AND lat/lng!)
    this.http
      .get<{ address?: string; district?: string; city?: string; state?: string; lat?: string; lng?: string }>(
        `https://cep.awesomeapi.com.br/json/${digits}`,
      )
      .subscribe({
        next: (res) => {
          this.cepLoading.set(false);
          this.cepLookedUp.set(true);
          this.form.patchValue({
            street: res.address || this.form.controls.street.value,
            neighborhood: res.district || this.form.controls.neighborhood.value,
            city: res.city || this.form.controls.city.value,
            state: res.state || this.form.controls.state.value,
            latitude: res.lat || '',
            longitude: res.lng || '',
          });
          if (!res.lat || !res.lng) {
            this.geocodeAddress(res.address, res.district, res.city, res.state);
          }
        },
        error: () => {
          // 2) Fallback to ViaCEP + Nominatim geocoding
          this.http.get<ViaCepResponse>(`https://viacep.com.br/ws/${digits}/json/`).subscribe({
            next: (res) => {
              this.cepLoading.set(false);
              if (res.erro) {
                this.cepError.set('CEP não encontrado.');
                return;
              }
              this.cepLookedUp.set(true);
              this.form.patchValue({
                street: res.logradouro || this.form.controls.street.value,
                neighborhood: res.bairro || this.form.controls.neighborhood.value,
                city: res.localidade || this.form.controls.city.value,
                state: res.uf || this.form.controls.state.value,
              });
              this.geocodeAddress(res.logradouro, res.bairro, res.localidade, res.uf);
            },
            error: () => {
              this.cepLoading.set(false);
              this.cepError.set('Erro ao consultar o CEP.');
            },
          });
        },
      });
  }

  private loadProperty(id: string): void {
    this.propertyService.getById(id).subscribe({
      next: (p) => {
        this.form.patchValue({
          code: p.code,
          title: p.title,
          description: p.description ?? '',
          type: p.type,
          purpose: p.purpose,
          status: p.status,
          salePrice: p.salePrice,
          rentPrice: p.rentPrice,
          condoFee: p.condoFee,
          propertyTax: p.propertyTax,
          bedrooms: p.bedrooms !== null ? String(p.bedrooms) : '',
          suites: p.suites !== null ? String(p.suites) : '',
          bathrooms: p.bathrooms !== null ? String(p.bathrooms) : '',
          parkingSpaces: p.parkingSpaces !== null ? String(p.parkingSpaces) : '',
          totalArea: p.totalArea !== null ? String(p.totalArea) : '',
          builtArea: p.builtArea !== null ? String(p.builtArea) : '',
          furnished: p.furnished,
          acceptsPets: p.acceptsPets,
          zipCode: p.zipCode ?? '',
          street: p.street ?? '',
          number: p.number ?? '',
          complement: p.complement ?? '',
          neighborhood: p.neighborhood ?? '',
          city: p.city,
          state: p.state,
          latitude: p.latitude != null ? String(p.latitude) : '',
          longitude: p.longitude != null ? String(p.longitude) : '',
        });
        this.salePriceDisplay.set(p.salePrice ? this.formatBrl(p.salePrice) : '');
        this.rentPriceDisplay.set(p.rentPrice ? this.formatBrl(p.rentPrice) : '');
        this.condoFeeDisplay.set(p.condoFee ? this.formatBrl(p.condoFee) : '');
        this.propertyTaxDisplay.set(p.propertyTax ? this.formatBrl(p.propertyTax) : '');
        this.selectedAmenities.set(p.amenities ?? []);
        this.selectedNearby.set(p.nearbyPlaces ?? []);
        this.photos.set(p.photos);
      },
      error: () => this.router.navigate(['/properties']),
    });
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    const payload: PropertyRequest = {
      code: raw.code?.trim() || null,
      title: raw.title!,
      description: raw.description?.trim() || null,
      type: raw.type!,
      purpose: raw.purpose!,
      status: raw.status || 'AVAILABLE',
      assignedBrokerId: raw.assignedBrokerId || null,
      salePrice: this.isForSale() ? raw.salePrice : null,
      rentPrice: this.isForRent() ? raw.rentPrice : null,
      condoFee: raw.condoFee,
      propertyTax: raw.propertyTax,
      bedrooms: this.parseIntOrNull(raw.bedrooms),
      suites: this.parseIntOrNull(raw.suites),
      bathrooms: this.parseIntOrNull(raw.bathrooms),
      parkingSpaces: this.parseIntOrNull(raw.parkingSpaces),
      totalArea: this.parseDecimalOrNull(raw.totalArea),
      builtArea: this.parseDecimalOrNull(raw.builtArea),
      furnished: !!raw.furnished,
      acceptsPets: !!raw.acceptsPets,
      amenities: this.selectedAmenities(),
      nearbyPlaces: this.selectedNearby(),
      zipCode: raw.zipCode?.trim() || null,
      street: raw.street?.trim() || null,
      number: raw.number?.trim() || null,
      complement: raw.complement?.trim() || null,
      neighborhood: raw.neighborhood?.trim() || null,
      city: raw.city!,
      state: raw.state!.toUpperCase(),
      latitude: this.parseDecimalOrNull(raw.latitude),
      longitude: this.parseDecimalOrNull(raw.longitude),
    };

    const req$ = this.isEdit() && this.propertyId()
      ? this.propertyService.update(this.propertyId()!, payload)
      : this.propertyService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.ui.success(this.isEdit() ? 'Imóvel atualizado com sucesso!' : 'Imóvel cadastrado com sucesso!');
        this.router.navigate(['/properties']);
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        const problem = err.error as ProblemDetail | undefined;
        const msg = problem?.detail || 'Não foi possível salvar o imóvel.';
        this.errorMessage.set(msg);
        this.ui.error(msg);
      },
    });
  }

  onPhotoFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    const id = this.propertyId();
    if (!file || !id) return;

    this.uploadingPhoto.set(true);
    this.uploadService.uploadImage(file).subscribe({
      next: (res) => {
        this.propertyService.addPhoto(id, res.url, this.newPhotoCaption.trim() || undefined).subscribe({
          next: () => {
            this.uploadingPhoto.set(false);
            this.newPhotoCaption = '';
            input.value = '';
            this.ui.success('Foto enviada e adicionada!');
            this.loadProperty(id);
          },
          error: () => {
            this.uploadingPhoto.set(false);
            this.ui.error('Não foi possível salvar a foto no imóvel.');
          },
        });
      },
      error: () => {
        this.uploadingPhoto.set(false);
        this.ui.error('Não foi possível fazer upload da imagem.');
      },
    });
  }

  generateDescription(): void {
    if (this.generatingDesc()) return;
    this.generatingDesc.set(true);
    const raw = this.form.getRawValue();
    this.propertyService
      .generateDescription({
        title: raw.title || '',
        type: raw.type || 'HOUSE',
        purpose: raw.purpose || 'SALE',
        salePrice: this.isForSale() ? raw.salePrice : null,
        rentPrice: this.isForRent() ? raw.rentPrice : null,
        bedrooms: this.parseIntOrNull(raw.bedrooms),
        suites: this.parseIntOrNull(raw.suites),
        bathrooms: this.parseIntOrNull(raw.bathrooms),
        parkingSpaces: this.parseIntOrNull(raw.parkingSpaces),
        totalArea: this.parseDecimalOrNull(raw.totalArea),
        builtArea: this.parseDecimalOrNull(raw.builtArea),
        furnished: !!raw.furnished,
        acceptsPets: !!raw.acceptsPets,
        neighborhood: raw.neighborhood || null,
        city: raw.city || '',
        state: raw.state || '',
      })
      .subscribe({
        next: (res) => {
          this.generatingDesc.set(false);
          this.form.controls.description.setValue(res.description);
          this.ui.success('Descrição gerada! Você pode editar como quiser.');
        },
        error: () => {
          this.generatingDesc.set(false);
          this.ui.error('Não foi possível gerar a descrição.');
        },
      });
  }

  addPhoto(): void {
    const id = this.propertyId();
    if (!id || !this.newPhotoUrl.trim()) return;
    this.propertyService.addPhoto(id, this.newPhotoUrl.trim(), this.newPhotoCaption.trim() || undefined).subscribe({
      next: () => {
        this.newPhotoUrl = '';
        this.newPhotoCaption = '';
        this.ui.success('Foto adicionada à galeria!');
        this.loadProperty(id);
      },
      error: () => this.ui.error('Não foi possível adicionar a foto.'),
    });
  }

  setCover(photoId: string): void {
    const id = this.propertyId();
    if (!id) return;
    this.propertyService.setCoverPhoto(id, photoId).subscribe({
      next: () => {
        this.ui.success('Foto de capa atualizada!');
        this.loadProperty(id);
      },
      error: () => this.ui.error('Não foi possível alterar a capa.'),
    });
  }

  async removePhoto(photoId: string): Promise<void> {
    const id = this.propertyId();
    if (!id) return;
    const confirmed = await this.ui.confirm({
      title: 'Remover foto',
      message: 'Deseja remover esta foto da galeria do imóvel?',
      confirmLabel: 'Remover',
      danger: true,
    });
    if (!confirmed) return;

    this.propertyService.removePhoto(id, photoId).subscribe({
      next: () => {
        this.ui.success('Foto removida.');
        this.loadProperty(id);
      },
      error: () => this.ui.error('Não foi possível remover a foto.'),
    });
  }

  toggleAmenity(item: string): void {
    this.selectedAmenities.update((list) =>
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item],
    );
  }

  toggleNearby(item: string): void {
    this.selectedNearby.update((list) =>
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item],
    );
  }

  private setCurrencyDisplay(field: 'salePrice' | 'rentPrice' | 'condoFee' | 'propertyTax', value: string): void {
    if (field === 'salePrice') this.salePriceDisplay.set(value);
    if (field === 'rentPrice') this.rentPriceDisplay.set(value);
    if (field === 'condoFee') this.condoFeeDisplay.set(value);
    if (field === 'propertyTax') this.propertyTaxDisplay.set(value);
  }

  private formatBrl(value: number): string {
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  private geocodeAddress(street?: string, neighborhood?: string, city?: string, state?: string): void {
    const query = [street, neighborhood, city, state, 'Brasil'].filter(Boolean).join(', ');
    if (!query) return;
    this.geoLoading.set(true);
    this.http
      .get<Array<{ lat: string; lon: string }>>(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
      )
      .subscribe({
        next: (results) => {
          this.geoLoading.set(false);
          if (results && results.length > 0) {
            this.form.patchValue({
              latitude: results[0].lat,
              longitude: results[0].lon,
            });
          } else {
            this.form.patchValue({ latitude: '', longitude: '' });
          }
        },
        error: () => {
          this.geoLoading.set(false);
        },
      });
  }

  private parseIntOrNull(val: string | null | undefined): number | null {
    if (!val || !val.trim()) return null;
    const n = parseInt(val.trim(), 10);
    return Number.isNaN(n) ? null : n;
  }

  private parseDecimalOrNull(val: string | null | undefined): number | null {
    if (!val || !val.trim()) return null;
    const n = parseFloat(val.trim().replace(',', '.'));
    return Number.isNaN(n) ? null : n;
  }
}
