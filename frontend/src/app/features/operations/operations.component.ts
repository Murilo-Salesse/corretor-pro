import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  CheckCircle2,
  FileSignature,
  KeyRound,
  LucideAngularModule,
  Plus,
  RotateCcw,
  Trash2,
  UserCheck,
} from 'lucide-angular';
import { PropertySummary } from '../../core/models/property.models';
import {
  OperationsService,
  PropertyKeyItem,
  PropertyProposal,
  ProposalStatus,
} from '../../core/services/operations.service';
import { PropertyService } from '../../core/services/property.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { AppDatePickerComponent } from '../../shared/components/app-date-picker/app-date-picker.component';
import { AppSelectComponent, SelectOption } from '../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-operations',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe, LucideAngularModule, AppSelectComponent, AppDatePickerComponent],
  template: `
    <div class="space-y-6 animate-fade-up">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Propostas &amp; Chaves</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">Controle propostas recebidas e acompanhe com quem está cada chave da sua carteira</span>
          </div>
        </div>
      </div>

      <!-- KPI Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white border border-slate-200 rounded-sm p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Propostas Pendentes</div>
          <div class="text-2xl font-bold text-[#CFA041] mt-1">{{ pendingProposalsCount() }}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Propostas Aceitas</div>
          <div class="text-2xl font-bold text-emerald-600 mt-1">{{ acceptedProposalsCount() }}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Chaves Disponíveis</div>
          <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ availableKeysCount() }}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-4">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Chaves Retiradas</div>
          <div class="text-2xl font-bold text-amber-600 mt-1">{{ checkedOutKeysCount() }}</div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          (click)="activeTab.set('proposals')"
          class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'proposals' ? 'border-[#CFA041] text-[#1B2430] bg-white' : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          <lucide-icon [img]="FileSignatureIcon" class="w-4 h-4" />
          Propostas ({{ proposals().length }})
        </button>
        <button
          type="button"
          (click)="activeTab.set('keys')"
          class="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'keys' ? 'border-[#CFA041] text-[#1B2430] bg-white' : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          <lucide-icon [img]="KeyRoundIcon" class="w-4 h-4" />
          Controle de Chaves ({{ keys().length }})
        </button>
      </div>

      @if (activeTab() === 'proposals') {
        <!-- PROPOSALS TAB -->
        <div class="space-y-4">
          <div class="flex justify-end">
            <button
              type="button"
              (click)="showProposalForm.set(!showProposalForm())"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              <lucide-icon [img]="PlusIcon" class="w-4 h-4" />
              {{ showProposalForm() ? 'Fechar' : 'Nova Proposta' }}
            </button>
          </div>

          @if (showProposalForm()) {
            <form (ngSubmit)="createProposal()" class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 space-y-4">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Registrar Proposta</h2>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Imóvel *</label>
                  <app-select [(ngModel)]="propPropertyId" name="propPropertyId" [options]="propertyOptions()" placeholder="Selecione o imóvel..." />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Nome do Proponente *</label>
                  <input [(ngModel)]="propBuyerName" name="propBuyerName" required placeholder="Nome do comprador/inquilino" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">WhatsApp / Telefone</label>
                  <input [(ngModel)]="propBuyerPhone" name="propBuyerPhone" placeholder="(18) 99999-9999" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Valor Proposto (R$) *</label>
                  <input type="number" [(ngModel)]="propValue" name="propValue" required placeholder="350000" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Forma de Pagamento</label>
                  <app-select [(ngModel)]="propPaymentMethod" name="propPaymentMethod" [options]="paymentOptions" placeholder="Selecione..." />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Validade da Proposta</label>
                  <app-date-picker [(ngModel)]="propValidUntil" name="propValidUntil" placeholder="Selecionar data..." />
                </div>
                <div class="md:col-span-3 space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Condições / Observações</label>
                  <input [(ngModel)]="propNotes" name="propNotes" placeholder="Ex: Entrada de 20% + financiamento Caixa, aceita carro na troca..." class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
                </div>
              </div>
              <div class="flex justify-end gap-2">
                <button type="button" (click)="showProposalForm.set(false)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">Cancelar</button>
                <button type="submit" [disabled]="saving() || !propPropertyId || !propBuyerName.trim() || !propValue" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer">
                  Salvar Proposta
                </button>
              </div>
            </form>
          }

          @if (proposals().length === 0) {
            <div class="bg-white border border-slate-200 rounded-sm p-12 text-center text-sm text-slate-500">
              Nenhuma proposta registrada ainda. Clique em <strong>Nova Proposta</strong> para acompanhar suas negociações.
            </div>
          } @else {
            <div class="space-y-3">
              @for (p of proposals(); track p.id) {
                <div class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div class="space-y-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-base font-bold text-[#1B2430]">{{ p.proposedValue | currency:'BRL':'symbol':'1.0-0' }}</span>
                      <span class="px-2 py-0.5 rounded-sm text-[11px] font-semibold" [class]="proposalStatusClass(p.status)">
                        {{ proposalStatusLabel(p.status) }}
                      </span>
                      @if (p.paymentMethod) {
                        <span class="px-2 py-0.5 rounded-sm bg-slate-100 text-slate-600 text-[11px] font-medium">{{ p.paymentMethod }}</span>
                      }
                    </div>
                    <div class="text-sm font-semibold text-[#1B2430]">
                      {{ p.buyerName }}
                      @if (p.buyerPhone) { <span class="text-xs font-normal text-slate-500">({{ p.buyerPhone }})</span> }
                    </div>
                    <div class="text-xs text-slate-600">
                      <span class="font-bold text-[#CFA041]">{{ p.propertyCode }}</span> • {{ p.propertyTitle }}
                      @if (p.validUntil) { · Validade: {{ p.validUntil | date:'dd/MM/yyyy' }} }
                    </div>
                    @if (p.notes) {
                      <div class="mt-2 pt-2 border-t border-slate-100 space-y-1">
                        <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Histórico / Condições</div>
                        @for (line of splitNotes(p.notes); track $index) {
                          <div
                            class="text-xs px-2.5 py-1.5 rounded-sm"
                            [class]="line.startsWith('[Contraproposta') ? 'bg-blue-50 text-blue-900 border-l-2 border-blue-500 font-medium' : 'bg-slate-50 text-slate-600'"
                          >
                            {{ line }}
                          </div>
                        }
                      </div>
                    }
                  </div>

                  <div class="flex flex-wrap items-center gap-2 shrink-0">
                    @if (p.status === 'PENDING' || p.status === 'COUNTERED') {
                      <button type="button" (click)="setProposalStatus(p, 'ACCEPTED')" class="px-3 py-1.5 rounded-sm bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
                        Aceitar
                      </button>
                      <button type="button" (click)="openCounterModal(p)" class="px-3 py-1.5 rounded-sm border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold cursor-pointer">
                        Contraproposta
                      </button>
                      <button type="button" (click)="setProposalStatus(p, 'REJECTED')" class="px-3 py-1.5 rounded-sm border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer">
                        Recusar
                      </button>
                    }
                    <button type="button" (click)="deleteProposal(p)" class="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer" title="Excluir">
                      <lucide-icon [img]="Trash2Icon" class="w-4 h-4" />
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      } @else {
        <!-- KEYS TAB -->
        <div class="space-y-4">
          <div class="flex justify-end">
            <button
              type="button"
              (click)="showKeyForm.set(!showKeyForm())"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              <lucide-icon [img]="PlusIcon" class="w-4 h-4" />
              {{ showKeyForm() ? 'Fechar' : 'Cadastrar Chave' }}
            </button>
          </div>

          @if (showKeyForm()) {
            <form (ngSubmit)="createKey()" class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 space-y-4">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Cadastrar Chave de Imóvel</h2>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Imóvel *</label>
                  <app-select [(ngModel)]="keyPropertyId" name="keyPropertyId" [options]="propertyOptions()" placeholder="Selecione o imóvel..." />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Identificação / Gancho *</label>
                  <input [(ngModel)]="keyCode" name="keyCode" required placeholder="Ex: CH-01 ou Gancho 12" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Onde fica guardada</label>
                  <input [(ngModel)]="keyLocation" name="keyLocation" placeholder="Ex: Quadro da imobiliária / Portaria" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
                </div>
              </div>
              <div class="flex justify-end gap-2">
                <button type="button" (click)="showKeyForm.set(false)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">Cancelar</button>
                <button type="submit" [disabled]="saving() || !keyPropertyId || !keyCode.trim()" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer">
                  Salvar Chave
                </button>
              </div>
            </form>
          }

          @if (keys().length === 0) {
            <div class="bg-white border border-slate-200 rounded-sm p-12 text-center text-sm text-slate-500">
              Nenhuma chave cadastrada. Cadastre as chaves dos imóveis para registrar retiradas e devoluções.
            </div>
          } @else {
            <div class="space-y-3">
              @for (k of keys(); track k.id) {
                <div class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div class="space-y-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="px-2 py-0.5 rounded-sm bg-[#1B2430] text-[#CFA041] text-xs font-bold">{{ k.code }}</span>
                      <span
                        class="px-2 py-0.5 rounded-sm text-[11px] font-semibold"
                        [class]="k.status === 'AVAILABLE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'"
                      >
                        {{ k.status === 'AVAILABLE' ? 'Disponível' : 'Retirada' }}
                      </span>
                      @if (k.location) {
                        <span class="text-xs text-slate-500">{{ k.location }}</span>
                      }
                    </div>
                    <div class="text-sm font-semibold text-[#1B2430]">
                      <span class="text-[#CFA041]">{{ k.propertyCode }}</span> • {{ k.propertyTitle }}
                    </div>
                    @if (k.status === 'CHECKED_OUT' && k.holderName) {
                      <div class="text-xs text-amber-800 bg-amber-50/70 inline-block px-2.5 py-1 rounded-sm mt-1">
                        Com: <strong>{{ k.holderName }}</strong>
                        @if (k.holderPhone) { ({{ k.holderPhone }}) }
                        @if (k.checkedOutAt) { · desde {{ k.checkedOutAt | date:"dd/MM 'às' HH:mm" }} }
                      </div>
                    }
                  </div>

                  <div class="flex items-center gap-2 shrink-0">
                    @if (k.status === 'AVAILABLE') {
                      <button
                        type="button"
                        (click)="openCheckoutModal(k)"
                        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        <lucide-icon [img]="UserCheckIcon" class="w-3.5 h-3.5" />
                        Registrar Retirada
                      </button>
                    } @else {
                      <button
                        type="button"
                        (click)="returnKey(k)"
                        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        <lucide-icon [img]="RotateCcwIcon" class="w-3.5 h-3.5" />
                        Registrar Devolução
                      </button>
                    }
                    <button type="button" (click)="deleteKey(k)" class="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer" title="Excluir">
                      <lucide-icon [img]="Trash2Icon" class="w-4 h-4" />
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>

    <!-- Counter Proposal Modal -->
    @if (counterProposalItem(); as cp) {
      <div class="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4" (click)="counterProposalItem.set(null)">
        <div class="bg-white rounded-sm shadow-xl max-w-md w-full p-6 space-y-4" (click)="$event.stopPropagation()">
          <h3 class="text-sm font-bold uppercase tracking-wider text-[#1B2430]">
            Registrar Contraproposta — {{ cp.propertyCode }}
          </h3>
          <p class="text-xs text-slate-500">
            Proponente: <strong>{{ cp.buyerName }}</strong> · Valor atual: <strong>{{ cp.proposedValue | currency:'BRL':'symbol':'1.0-0' }}</strong>
          </p>
          <div class="space-y-3">
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Novo Valor da Contraproposta (R$) *</label>
              <input type="number" [(ngModel)]="counterValue" placeholder="340000" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Condições / Detalhes da Contraproposta *</label>
              <textarea [(ngModel)]="counterNotes" rows="3" placeholder="Ex: Proprietário aceita R$ 340.000 à vista ou R$ 350.000 financiado..." class="w-full p-2.5 rounded-sm border border-slate-300 text-sm"></textarea>
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="counterProposalItem.set(null)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">Cancelar</button>
            <button type="button" [disabled]="!counterValue || !counterNotes.trim()" (click)="confirmCounterProposal()" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer">
              Salvar Contraproposta
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Checkout Key Modal -->
    @if (checkoutKeyItem(); as k) {
      <div class="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4" (click)="checkoutKeyItem.set(null)">
        <div class="bg-white rounded-sm shadow-xl max-w-md w-full p-6 space-y-4" (click)="$event.stopPropagation()">
          <h3 class="text-sm font-bold uppercase tracking-wider text-[#1B2430]">
            Registrar Retirada — {{ k.code }} ({{ k.propertyCode }})
          </h3>
          <div class="space-y-3">
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Quem está retirando? *</label>
              <input [(ngModel)]="checkoutHolderName" placeholder="Nome do corretor, vistoriador ou cliente" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Telefone / WhatsApp</label>
              <input [(ngModel)]="checkoutHolderPhone" placeholder="(18) 99999-9999" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="checkoutKeyItem.set(null)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">Cancelar</button>
            <button type="button" [disabled]="!checkoutHolderName.trim()" (click)="confirmCheckout()" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer">
              Confirmar Retirada
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class OperationsComponent implements OnInit {
  private readonly opsService = inject(OperationsService);
  private readonly propertyService = inject(PropertyService);
  private readonly ui = inject(UiFeedbackService);

  readonly FileSignatureIcon = FileSignature;
  readonly KeyRoundIcon = KeyRound;
  readonly PlusIcon = Plus;
  readonly Trash2Icon = Trash2;
  readonly UserCheckIcon = UserCheck;
  readonly RotateCcwIcon = RotateCcw;
  readonly CheckCircle2Icon = CheckCircle2;

  readonly activeTab = signal<'proposals' | 'keys'>('proposals');
  readonly proposals = signal<PropertyProposal[]>([]);
  readonly keys = signal<PropertyKeyItem[]>([]);
  readonly properties = signal<PropertySummary[]>([]);
  readonly showProposalForm = signal(false);
  readonly showKeyForm = signal(false);
  readonly saving = signal(false);
  readonly checkoutKeyItem = signal<PropertyKeyItem | null>(null);
  readonly counterProposalItem = signal<PropertyProposal | null>(null);
  counterValue: number | null = null;
  counterNotes = '';

  readonly pendingProposalsCount = computed(() => this.proposals().filter((p) => p.status === 'PENDING' || p.status === 'COUNTERED').length);
  readonly acceptedProposalsCount = computed(() => this.proposals().filter((p) => p.status === 'ACCEPTED').length);
  readonly availableKeysCount = computed(() => this.keys().filter((k) => k.status === 'AVAILABLE').length);
  readonly checkedOutKeysCount = computed(() => this.keys().filter((k) => k.status === 'CHECKED_OUT').length);

  readonly propertyOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Selecione o imóvel...' },
    ...this.properties().map((p) => ({ value: p.id, label: `${p.code} - ${p.title}` })),
  ]);

  readonly paymentOptions: SelectOption[] = [
    { value: 'À vista', label: 'À vista' },
    { value: 'Financiamento', label: 'Financiamento bancário' },
    { value: 'Permuta', label: 'Permuta / Troca' },
    { value: 'Entrada + Financiamento', label: 'Entrada + Financiamento' },
    { value: 'Parcelamento Direto', label: 'Parcelamento Direto' },
  ];

  // Proposal form
  propPropertyId = '';
  propBuyerName = '';
  propBuyerPhone = '';
  propValue: number | null = null;
  propPaymentMethod = 'Financiamento';
  propValidUntil = '';
  propNotes = '';

  // Key form
  keyPropertyId = '';
  keyCode = '';
  keyLocation = 'Na imobiliária';

  // Checkout modal
  checkoutHolderName = '';
  checkoutHolderPhone = '';

  ngOnInit(): void {
    this.loadAll();
    this.propertyService.list({ size: 100 }).subscribe((res) => this.properties.set(res.content));
  }

  loadAll(): void {
    this.opsService.listProposals().subscribe((list) => this.proposals.set(list));
    this.opsService.listKeys().subscribe((list) => this.keys.set(list));
  }

  createProposal(): void {
    if (!this.propPropertyId || !this.propBuyerName.trim() || !this.propValue) return;
    this.saving.set(true);
    this.opsService
      .createProposal({
        propertyId: this.propPropertyId,
        buyerName: this.propBuyerName.trim(),
        buyerPhone: this.propBuyerPhone.trim() || null,
        proposedValue: this.propValue,
        paymentMethod: this.propPaymentMethod || null,
        validUntil: this.propValidUntil || null,
        notes: this.propNotes.trim() || null,
      })
      .subscribe({
        next: (created) => {
          this.proposals.update((list) => [created, ...list]);
          this.saving.set(false);
          this.showProposalForm.set(false);
          this.propBuyerName = '';
          this.propBuyerPhone = '';
          this.propValue = null;
          this.propNotes = '';
          this.ui.success('Proposta registrada!');
        },
        error: () => {
          this.saving.set(false);
          this.ui.error('Não foi possível registrar a proposta.');
        },
      });
  }

  openCounterModal(p: PropertyProposal): void {
    this.counterProposalItem.set(p);
    this.counterValue = p.proposedValue;
    this.counterNotes = '';
  }

  confirmCounterProposal(): void {
    const p = this.counterProposalItem();
    if (!p || !this.counterValue || !this.counterNotes.trim()) return;
    const now = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const formattedVal = this.counterValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
    this.opsService
      .updateProposalStatus(p.id, 'COUNTERED', {
        proposedValue: this.counterValue,
        notes: `[Contraproposta · ${now} · ${formattedVal}] ${this.counterNotes.trim()}`,
      })
      .subscribe({
        next: (updated) => {
          this.proposals.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
          this.counterProposalItem.set(null);
          this.ui.success('Contraproposta registrada no histórico!');
        },
        error: () => this.ui.error('Não foi possível salvar a contraproposta.'),
      });
  }

  splitNotes(notes: string): string[] {
    return notes
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  }

  setProposalStatus(p: PropertyProposal, status: ProposalStatus): void {
    this.opsService.updateProposalStatus(p.id, status).subscribe({
      next: (updated) => {
        this.proposals.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
        this.ui.success(`Proposta marcada como "${this.proposalStatusLabel(status)}".`);
      },
      error: () => this.ui.error('Não foi possível atualizar a proposta.'),
    });
  }

  deleteProposal(p: PropertyProposal): void {
    this.opsService.deleteProposal(p.id).subscribe({
      next: () => {
        this.proposals.update((list) => list.filter((x) => x.id !== p.id));
        this.ui.success('Proposta removida.');
      },
    });
  }

  createKey(): void {
    if (!this.keyPropertyId || !this.keyCode.trim()) return;
    this.saving.set(true);
    this.opsService
      .createKey({
        propertyId: this.keyPropertyId,
        code: this.keyCode.trim(),
        location: this.keyLocation.trim() || null,
      })
      .subscribe({
        next: (created) => {
          this.keys.update((list) => [created, ...list]);
          this.saving.set(false);
          this.showKeyForm.set(false);
          this.keyCode = '';
          this.ui.success('Chave cadastrada!');
        },
        error: () => {
          this.saving.set(false);
          this.ui.error('Não foi possível cadastrar a chave.');
        },
      });
  }

  openCheckoutModal(k: PropertyKeyItem): void {
    this.checkoutKeyItem.set(k);
    this.checkoutHolderName = '';
    this.checkoutHolderPhone = '';
  }

  confirmCheckout(): void {
    const k = this.checkoutKeyItem();
    if (!k || !this.checkoutHolderName.trim()) return;
    this.opsService
      .checkoutKey(k.id, {
        holderName: this.checkoutHolderName.trim(),
        holderPhone: this.checkoutHolderPhone.trim() || null,
      })
      .subscribe({
        next: (updated) => {
          this.keys.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
          this.checkoutKeyItem.set(null);
          this.ui.success('Retirada de chave registrada!');
        },
      });
  }

  returnKey(k: PropertyKeyItem): void {
    this.opsService.returnKey(k.id).subscribe({
      next: (updated) => {
        this.keys.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
        this.ui.success('Devolução registrada!');
      },
    });
  }

  deleteKey(k: PropertyKeyItem): void {
    this.opsService.deleteKey(k.id).subscribe({
      next: () => {
        this.keys.update((list) => list.filter((x) => x.id !== k.id));
        this.ui.success('Chave removida.');
      },
    });
  }

  proposalStatusLabel(s: ProposalStatus): string {
    switch (s) {
      case 'PENDING': return 'Pendente';
      case 'ACCEPTED': return 'Aceita';
      case 'COUNTERED': return 'Contraproposta';
      case 'REJECTED': return 'Recusada';
    }
  }

  proposalStatusClass(s: ProposalStatus): string {
    switch (s) {
      case 'PENDING': return 'bg-amber-50 text-amber-800 border border-amber-200';
      case 'ACCEPTED': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'COUNTERED': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'REJECTED': return 'bg-red-50 text-red-700 border border-red-200';
    }
  }
}
