import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  Building2,
  CameraOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileUp,
  Image,
  KeyRound,
  Link2,
  LucideAngularModule,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-angular';
import {
  ImportSummaryResponse,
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
  imports: [FormsModule, RouterLink, CurrencyPipe, AppSelectComponent, LucideAngularModule],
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

        <div class="flex flex-wrap items-center gap-2">
          @if (auth.broker(); as broker) {
            <button
              type="button"
              (click)="copyPortalLink(broker.slug || broker.id)"
              class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {{ portalCopied() ? '✓ Link copiado!' : 'Link do portal' }}
            </button>
            <button
              type="button"
              (click)="copyBioLink(broker.slug || broker.id)"
              class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-sm border border-slate-300 bg-white hover:border-[#CFA041] text-slate-700 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              title="Copiar link estilo Linktree para sua bio do Instagram"
            >
              <lucide-icon [img]="Link2Icon" class="w-3.5 h-3.5 text-[#CFA041]" />
              {{ bioCopied() ? 'BioLink copiado!' : 'BioLink' }}
            </button>
            <a
              [routerLink]="['/corretor', broker.slug || broker.id]"
              target="_blank"
              class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-sm border border-slate-300 bg-white hover:border-[#CFA041] text-slate-700 text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Ver portal ↗
            </a>
          }
          <button
            type="button"
            (click)="openImportModal()"
            class="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-sm border border-[#CFA041] bg-[#CFA041]/10 hover:bg-[#CFA041]/20 text-[#8a6518] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <lucide-icon [img]="UploadIcon" class="w-3.5 h-3.5" />
            Importar XML/CSV
          </button>
          <a
            routerLink="/properties/new"
            class="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
          >
            <lucide-icon [img]="PlusIcon" class="w-4 h-4" />
            Novo Imóvel
          </a>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          (click)="quickFilter('ALL')"
          class="text-left bg-white border rounded-sm p-4 transition-all cursor-pointer"
          [class]="activeQuickFilter() === 'ALL' ? 'border-[#1B2430] ring-1 ring-[#1B2430]' : 'border-slate-200 hover:border-slate-300'"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="w-8 h-8 rounded-sm bg-slate-100 text-[#1B2430] flex items-center justify-center">
              <lucide-icon [img]="Building2Icon" class="w-4 h-4" />
            </span>
          </div>
          <div class="text-2xl font-semibold text-[#1B2430]">{{ kpiTotal() }}</div>
          <div class="text-xs text-slate-500 mt-0.5">Total da carteira</div>
        </button>

        <button
          type="button"
          (click)="quickFilter('AVAILABLE')"
          class="text-left bg-white border rounded-sm p-4 transition-all cursor-pointer"
          [class]="activeQuickFilter() === 'AVAILABLE' ? 'border-emerald-600 ring-1 ring-emerald-600' : 'border-slate-200 hover:border-slate-300'"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="w-8 h-8 rounded-sm bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <lucide-icon [img]="CheckCircle2Icon" class="w-4 h-4" />
            </span>
          </div>
          <div class="text-2xl font-semibold text-[#1B2430]">{{ kpiAvailable() }}</div>
          <div class="text-xs text-slate-500 mt-0.5">Disponíveis</div>
        </button>

        <button
          type="button"
          (click)="quickFilter('NO_PHOTOS')"
          class="text-left bg-white border rounded-sm p-4 transition-all cursor-pointer"
          [class]="activeQuickFilter() === 'NO_PHOTOS' ? 'border-amber-600 ring-1 ring-amber-600' : 'border-slate-200 hover:border-slate-300'"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="w-8 h-8 rounded-sm bg-amber-50 text-amber-600 flex items-center justify-center">
              <lucide-icon [img]="CameraOffIcon" class="w-4 h-4" />
            </span>
          </div>
          <div class="text-2xl font-semibold text-[#1B2430]">{{ kpiNoPhotos() }}</div>
          <div class="text-xs text-slate-500 mt-0.5">Sem fotos</div>
        </button>

        <button
          type="button"
          (click)="quickFilter('CLOSED')"
          class="text-left bg-white border rounded-sm p-4 transition-all cursor-pointer"
          [class]="activeQuickFilter() === 'CLOSED' ? 'border-[#CFA041] ring-1 ring-[#CFA041]' : 'border-slate-200 hover:border-slate-300'"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="w-8 h-8 rounded-sm bg-[#CFA041]/15 text-[#8a6518] flex items-center justify-center">
              <lucide-icon [img]="KeyRoundIcon" class="w-4 h-4" />
            </span>
          </div>
          <div class="text-2xl font-semibold text-[#1B2430]">{{ kpiClosed() }}</div>
          <div class="text-xs text-slate-500 mt-0.5">Vendidos / Alugados</div>
        </button>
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
            @if (search || purpose || type || status || activeQuickFilter() !== 'ALL') {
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
      } @else if (displayedProperties().length === 0) {
        <!-- Empty State -->
        <div class="bg-white border border-slate-200 rounded-sm p-12 text-center space-y-3">
          <div class="w-12 h-12 rounded-sm bg-[#1B2430] text-[#CFA041] mx-auto flex items-center justify-center">
            <lucide-icon [img]="Building2Icon" class="w-6 h-6" />
          </div>
          <h3 class="text-lg font-medium text-[#1B2430]">Nenhum imóvel encontrado</h3>
          <p class="text-sm text-slate-500 max-w-md mx-auto">
            Cadastre seu primeiro imóvel ou importe sua carteira via XML/CSV para começar em segundos.
          </p>
          <div class="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              (click)="openImportModal()"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <lucide-icon [img]="UploadIcon" class="w-4 h-4" />
              Importar XML / CSV
            </button>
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
          @for (item of displayedProperties(); track item.id) {
            <article class="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <!-- Image + Overlays -->
              <div class="relative h-52 bg-slate-200 overflow-hidden">
                @if (item.coverPhotoUrl) {
                  <img [src]="item.coverPhotoUrl" [alt]="item.title" class="w-full h-full object-cover" />
                } @else {
                  <div class="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400">
                    <lucide-icon [img]="CameraOffIcon" class="w-8 h-8 mb-1" />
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

                <!-- Bottom-right Photos Count -->
                <div class="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-black/60 text-white text-[11px] font-medium">
                  <lucide-icon [img]="ImageIcon" class="w-3 h-3" />
                  {{ item.photosCount ?? 0 }}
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
                <div class="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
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

                <!-- Ad Quality Score Bar -->
                @if (item.qualityScore !== undefined) {
                  <div class="mt-3 pt-3 border-t border-slate-100">
                    <div class="flex items-center justify-between text-xs mb-1">
                      <span class="inline-flex items-center gap-1 text-slate-600 font-medium">
                        <lucide-icon [img]="SparklesIcon" class="w-3.5 h-3.5 text-[#CFA041]" />
                        Qualidade do anúncio
                      </span>
                      <span class="font-bold" [class]="qualityTextClass(item.qualityScore)">
                        {{ item.qualityScore }}/100
                      </span>
                    </div>
                    <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        class="h-full rounded-full transition-all duration-300"
                        [class]="qualityBarClass(item.qualityScore)"
                        [style.width.%]="item.qualityScore"
                      ></div>
                    </div>

                    @if (item.qualityBreakdown?.length) {
                      <button
                        type="button"
                        (click)="toggleQualityDetails(item.id)"
                        class="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#1B2430] cursor-pointer"
                      >
                        {{ expandedQualityId() === item.id ? 'Ocultar detalhes' : (item.qualityScore < 100 ? 'Ver o que falta' : 'Ver pontuação') }}
                        <lucide-icon
                          [img]="expandedQualityId() === item.id ? ChevronUpIcon : ChevronDownIcon"
                          class="w-3 h-3"
                        />
                      </button>

                      @if (expandedQualityId() === item.id) {
                        <div class="mt-2 p-2.5 rounded-sm bg-slate-50 border border-slate-200/80 space-y-2 text-[11px]">
                          <p class="text-[10px] text-slate-400">
                            Avaliação automática de preenchimento (sem custo de IA).
                          </p>
                          @for (q of item.qualityBreakdown; track q.key) {
                            <div>
                              <div class="flex items-center justify-between">
                                <span class="font-medium text-slate-700">{{ q.label }}</span>
                                <span
                                  class="font-semibold"
                                  [class]="q.score === q.maxScore ? 'text-emerald-600' : 'text-amber-600'"
                                >
                                  {{ q.score }}/{{ q.maxScore }}
                                </span>
                              </div>
                              @if (q.tip) {
                                <p class="text-[10px] text-slate-500 mt-0.5">{{ q.tip }}</p>
                              }
                            </div>
                          }
                        </div>
                      }
                    }
                  </div>
                }

                <!-- Actions -->
                <div class="mt-auto pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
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

    <!-- Import XML / CSV Modal -->
    @if (importModalOpen()) {
      <div class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="bg-white rounded-sm shadow-xl max-w-lg w-full overflow-hidden animate-fade-up">
          <div class="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-[#1B2430] text-white">
            <div class="flex items-center gap-2">
              <lucide-icon [img]="FileUpIcon" class="w-4 h-4 text-[#CFA041]" />
              <h2 class="text-sm font-semibold uppercase tracking-wider">Importar Imóveis (XML / CSV)</h2>
            </div>
            <button
              type="button"
              (click)="closeImportModal()"
              class="text-white/70 hover:text-white cursor-pointer"
            >
              <lucide-icon [img]="XIcon" class="w-4 h-4" />
            </button>
          </div>

          <div class="p-5 space-y-4">
            <p class="text-sm text-slate-600">
              Envie o arquivo <strong>.xml</strong> (recomendado — importa todas as fotos e descrições) ou <strong>.csv</strong> exportado do seu sistema atual. Imóveis com o mesmo código serão atualizados automaticamente.
            </p>
            <div class="flex flex-wrap gap-1.5 text-[11px]">
              <span class="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700 font-medium">Villareal XML</span>
              <span class="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700 font-medium">VRSync / Kenlo / VivaReal</span>
              <span class="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700 font-medium">Grupo Pro XML</span>
              <span class="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-700 font-medium">Planilha CSV</span>
            </div>

            <label
              class="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-[#CFA041] rounded-sm p-6 text-center cursor-pointer transition-colors bg-slate-50/60"
            >
              <lucide-icon [img]="UploadIcon" class="w-7 h-7 text-[#CFA041]" />
              @if (selectedFile(); as file) {
                <span class="text-sm font-semibold text-[#1B2430]">{{ file.name }}</span>
                <span class="text-xs text-slate-500">{{ (file.size / 1024).toFixed(1) }} KB — clique para trocar</span>
              } @else {
                <span class="text-sm font-medium text-slate-700">Clique para escolher um arquivo .xml ou .csv</span>
                <span class="text-xs text-slate-400">Compatível com exportações de CRM imobiliário</span>
              }
              <input
                type="file"
                accept=".xml,.csv,text/xml,application/xml,text/csv"
                (change)="onFileSelected($event)"
                class="hidden"
              />
            </label>

            @if (importing()) {
              <div class="p-4 rounded-sm bg-[#F6F7F9] border border-slate-200 space-y-2.5">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-[#1B2430]">{{ importStageLabel() }}</span>
                  <span class="font-bold text-[#CFA041]">{{ importProgress() }}%</span>
                </div>
                <div class="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-[#CFA041] rounded-full transition-all duration-300 ease-out"
                    [style.width.%]="importProgress()"
                  ></div>
                </div>
                <p class="text-[11px] text-slate-500">
                  Não feche esta janela — estamos processando os imóveis e fotos do arquivo.
                </p>
              </div>
            }

            @if (importResult(); as res) {
              <div class="p-4 rounded-sm bg-emerald-50 border border-emerald-200 space-y-2 text-xs text-emerald-900">
                <div class="font-semibold text-sm text-emerald-800">Importação concluída!</div>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div class="bg-white rounded-sm p-2 border border-emerald-100 text-center">
                    <div class="text-base font-bold text-emerald-700">{{ res.imported }}</div>
                    <div class="text-[10px] text-slate-500">Novos</div>
                  </div>
                  <div class="bg-white rounded-sm p-2 border border-emerald-100 text-center">
                    <div class="text-base font-bold text-blue-700">{{ res.updated }}</div>
                    <div class="text-[10px] text-slate-500">Atualizados</div>
                  </div>
                  <div class="bg-white rounded-sm p-2 border border-emerald-100 text-center">
                    <div class="text-base font-bold text-[#8a6518]">{{ res.photosImported }}</div>
                    <div class="text-[10px] text-slate-500">Fotos</div>
                  </div>
                  <div class="bg-white rounded-sm p-2 border border-emerald-100 text-center">
                    <div class="text-base font-bold text-slate-600">{{ res.skipped }}</div>
                    <div class="text-[10px] text-slate-500">Ignorados</div>
                  </div>
                </div>
                @if (res.errors.length > 0) {
                  <div class="mt-2 pt-2 border-t border-emerald-200 text-amber-800 space-y-0.5 max-h-28 overflow-y-auto">
                    @for (err of res.errors; track err) {
                      <div>• {{ err }}</div>
                    }
                  </div>
                }
              </div>
            }

            <div class="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                (click)="closeImportModal()"
                class="px-4 py-2 rounded-sm border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Fechar
              </button>
              <button
                type="button"
                [disabled]="!selectedFile() || importing()"
                (click)="runImport()"
                class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                {{ importing() ? 'Importando...' : 'Importar agora' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class PropertiesListComponent implements OnInit {
  private readonly propertyService = inject(PropertyService);
  private readonly ui = inject(UiFeedbackService);
  readonly auth = inject(AuthService);

  // Icons
  readonly Building2Icon = Building2;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly CameraOffIcon = CameraOff;
  readonly KeyRoundIcon = KeyRound;
  readonly UploadIcon = Upload;
  readonly FileUpIcon = FileUp;
  readonly PlusIcon = Plus;
  readonly SparklesIcon = Sparkles;
  readonly ChevronDownIcon = ChevronDown;
  readonly ChevronUpIcon = ChevronUp;
  readonly Link2Icon = Link2;
  readonly ImageIcon = Image;
  readonly XIcon = X;

  readonly properties = signal<PropertySummary[]>([]);
  readonly totalElements = signal(0);
  readonly loading = signal(true);
  readonly importProgress = signal(0);
  readonly importStageLabel = signal('Enviando arquivo...');
  private importTimer: ReturnType<typeof setInterval> | null = null;
  readonly copiedId = signal<string | null>(null);
  readonly portalCopied = signal(false);
  readonly bioCopied = signal(false);
  readonly expandedQualityId = signal<string | null>(null);
  readonly activeQuickFilter = signal<'ALL' | 'AVAILABLE' | 'NO_PHOTOS' | 'CLOSED'>('ALL');

  // Import modal state
  readonly importModalOpen = signal(false);
  readonly selectedFile = signal<File | null>(null);
  readonly importing = signal(false);
  readonly importResult = signal<ImportSummaryResponse | null>(null);

  // KPIs computed from loaded portfolio
  readonly kpiTotal = computed(() => this.properties().length);
  readonly kpiAvailable = computed(() => this.properties().filter((p) => p.status === 'AVAILABLE').length);
  readonly kpiNoPhotos = computed(() => this.properties().filter((p) => (p.photosCount ?? (p.coverPhotoUrl ? 1 : 0)) === 0).length);
  readonly kpiClosed = computed(() => this.properties().filter((p) => p.status === 'SOLD' || p.status === 'RENTED').length);

  readonly displayedProperties = computed(() => {
    const list = this.properties();
    switch (this.activeQuickFilter()) {
      case 'AVAILABLE':
        return list.filter((p) => p.status === 'AVAILABLE');
      case 'NO_PHOTOS':
        return list.filter((p) => (p.photosCount ?? (p.coverPhotoUrl ? 1 : 0)) === 0);
      case 'CLOSED':
        return list.filter((p) => p.status === 'SOLD' || p.status === 'RENTED');
      default:
        return list;
    }
  });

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
        size: 100,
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

  quickFilter(filter: 'ALL' | 'AVAILABLE' | 'NO_PHOTOS' | 'CLOSED'): void {
    this.activeQuickFilter.set(filter);
  }

  clearFilters(): void {
    this.search = '';
    this.purpose = '';
    this.type = '';
    this.status = '';
    this.activeQuickFilter.set('ALL');
    this.loadProperties();
  }

  toggleQualityDetails(id: string): void {
    this.expandedQualityId.set(this.expandedQualityId() === id ? null : id);
  }

  qualityBarClass(score: number): string {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-red-500';
  }

  qualityTextClass(score: number): string {
    if (score >= 80) return 'text-emerald-700';
    if (score >= 50) return 'text-amber-700';
    return 'text-red-600';
  }

  openImportModal(): void {
    this.selectedFile.set(null);
    this.importResult.set(null);
    this.importModalOpen.set(true);
  }

  closeImportModal(): void {
    if (this.importing()) return;
    this.importModalOpen.set(false);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);
    this.importResult.set(null);
  }

  runImport(): void {
    const file = this.selectedFile();
    if (!file) return;
    this.importing.set(true);
    this.importProgress.set(12);
    this.importStageLabel.set('Enviando arquivo...');

    if (this.importTimer) clearInterval(this.importTimer);
    this.importTimer = setInterval(() => {
      const current = this.importProgress();
      if (current < 90) {
        const next = Math.min(90, current + (current < 50 ? 12 : 5));
        this.importProgress.set(next);
        if (next >= 35 && next < 70) {
          this.importStageLabel.set('Processando imóveis e descrições...');
        } else if (next >= 70) {
          this.importStageLabel.set('Importando fotos e finalizando...');
        }
      }
    }, 350);

    this.propertyService.importFile(file).subscribe({
      next: (res) => {
        if (this.importTimer) clearInterval(this.importTimer);
        this.importProgress.set(100);
        this.importStageLabel.set('Concluído!');
        setTimeout(() => {
          this.importing.set(false);
          this.importModalOpen.set(false);
          this.selectedFile.set(null);
          this.importProgress.set(0);
          this.ui.success(
            `Importação concluída: ${res.imported} novo(s), ${res.updated} atualizado(s) e ${res.photosImported} foto(s)!`,
          );
          this.loadProperties();
        }, 350);
      },
      error: (err) => {
        if (this.importTimer) clearInterval(this.importTimer);
        this.importing.set(false);
        this.importProgress.set(0);
        this.ui.error(err?.error?.message || 'Não foi possível importar o arquivo.');
      },
    });
  }

  copyPortalLink(brokerId: string): void {
    const url = `${window.location.origin}/corretor/${brokerId}`;
    navigator.clipboard.writeText(url);
    this.portalCopied.set(true);
    this.ui.success('Link do seu portal copiado!');
    setTimeout(() => this.portalCopied.set(false), 2000);
  }

  copyBioLink(brokerId: string): void {
    const url = `${window.location.origin}/bio/${brokerId}`;
    navigator.clipboard.writeText(url);
    this.bioCopied.set(true);
    this.ui.success('BioLink copiado! Cole na bio do seu Instagram.');
    setTimeout(() => this.bioCopied.set(false), 2000);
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
