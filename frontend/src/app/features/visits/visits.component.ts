import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Lead } from '../../core/models/lead.models';
import { PropertySummary } from '../../core/models/property.models';
import { Visit, VisitStatus } from '../../core/models/visit.models';
import { AuthService } from '../../core/services/auth.service';
import { LeadService } from '../../core/services/lead.service';
import { PropertyService } from '../../core/services/property.service';
import { TeamMember, TeamService } from '../../core/services/team.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { VisitService } from '../../core/services/visit.service';
import { formatPhoneBR } from '../../core/utils/phone-mask.util';
import { AppDatePickerComponent } from '../../shared/components/app-date-picker/app-date-picker.component';
import { AppSelectComponent, SelectOption } from '../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-visits',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, AppSelectComponent, AppDatePickerComponent],
  template: `
    <div class="space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Agenda de Visitas</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">{{ scheduledCount() }} visita(s) agendada(s)</span>
          </div>
        </div>

        <button
          type="button"
          (click)="showForm.set(!showForm())"
          class="px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          {{ showForm() ? 'Fechar' : '+ Agendar Visita' }}
        </button>
      </div>

      @if (showForm()) {
        <form [formGroup]="form" (ngSubmit)="createVisit()" class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 shadow-xs space-y-4">
          <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Nova Visita</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Imóvel *</label>
              <app-select formControlName="propertyId" [options]="propertyOptions()" placeholder="Selecione um imóvel..." />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Lead (opcional)</label>
              <app-select formControlName="leadId" [options]="leadOptions()" placeholder="Visitante avulso" (ngModelChange)="onSelectLead()" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Nome do Visitante *</label>
              <input formControlName="visitorName" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">WhatsApp / Telefone</label>
              <input formControlName="visitorPhone" (input)="onPhoneInput($event)" maxlength="15" placeholder="(18) 99999-9999" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Data e Hora *</label>
              <app-date-picker formControlName="scheduledAt" [includeTime]="true" placeholder="Selecionar data e hora..." />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Observações</label>
              <input formControlName="notes" placeholder="Ex: Pegar chaves na portaria" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm" />
            </div>
            @if (isAgencyOwner()) {
              <div class="space-y-1 md:col-span-2">
                <label class="text-xs font-semibold uppercase text-slate-600">Atribuir a um corretor da equipe (opcional)</label>
                <app-select formControlName="assignedBrokerId" [options]="teamOptions()" placeholder="Imobiliária (padrão)" />
              </div>
            }
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" (click)="showForm.set(false)" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">Cancelar</button>
            <button type="submit" [disabled]="saving() || form.invalid" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase cursor-pointer">
              {{ saving() ? 'Agendando...' : 'Agendar' }}
            </button>
          </div>
        </form>
      }

      <!-- Status Filter -->
      <div class="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
        @for (f of filters; track f.key) {
          <button
            type="button"
            (click)="statusFilter.set(f.key)"
            class="px-3.5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap text-center"
            [class]="statusFilter() === f.key ? 'bg-[#1B2430] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-[#CFA041]'"
          >
            {{ f.label }}
          </button>
        }
      </div>

      <!-- Visits List -->
      @if (loading()) {
        <div class="space-y-3">
          @for (n of [1, 2, 3]; track n) {
            <div class="bg-white border border-slate-200 rounded-sm h-24 animate-pulse"></div>
          }
        </div>
      } @else if (filteredVisits().length === 0) {
        <div class="bg-white border border-slate-200 rounded-sm p-12 text-center text-sm text-slate-500">
          Nenhuma visita encontrada neste filtro.
        </div>
      } @else {
        <div class="space-y-3">
          @for (v of filteredVisits(); track v.id) {
            <div class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="space-y-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="px-2 py-0.5 rounded-sm bg-[#1B2430] text-[#CFA041] text-xs font-bold">
                    {{ v.scheduledAt | date:'dd/MM/yyyy • HH:mm' }}
                  </span>
                  @if (v.brokerName && v.brokerName !== auth.broker()?.name) {
                    <span class="px-2 py-0.5 rounded-sm bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
                      Corretor: {{ v.brokerName }}
                    </span>
                  }
                  <span
                    class="px-2 py-0.5 rounded-sm text-xs font-semibold"
                    [class]="
                      v.status === 'SCHEDULED'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : v.status === 'COMPLETED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                    "
                  >
                    {{ v.status === 'SCHEDULED' ? 'Agendada' : v.status === 'COMPLETED' ? 'Realizada' : 'Cancelada' }}
                  </span>
                </div>
                <div class="font-semibold text-[#1B2430]">
                  {{ v.visitorName }}
                  @if (v.visitorPhone) { <span class="text-xs font-normal text-slate-500">({{ v.visitorPhone }})</span> }
                </div>
                <div class="text-xs text-slate-600">
                  <span class="font-semibold text-[#CFA041]">{{ v.propertyCode }}</span> • {{ v.propertyTitle }}
                </div>
                @if (v.notes) {
                  <p class="text-xs text-slate-500">{{ v.notes }}</p>
                }
              </div>

              <div class="flex items-center gap-2 shrink-0">
                @if (v.status === 'SCHEDULED') {
                  <button
                    type="button"
                    (click)="setStatus(v, 'COMPLETED')"
                    class="px-3 py-1.5 rounded-sm bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Realizada
                  </button>
                  <button
                    type="button"
                    (click)="setStatus(v, 'CANCELLED')"
                    class="px-3 py-1.5 rounded-sm border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer"
                  >
                    Cancelar
                  </button>
                }
                <button
                  type="button"
                  (click)="deleteVisit(v)"
                  class="px-2.5 py-1.5 rounded-sm text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                >
                  Excluir
                </button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class VisitsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly visitService = inject(VisitService);
  private readonly propertyService = inject(PropertyService);
  private readonly leadService = inject(LeadService);
  private readonly teamService = inject(TeamService);
  private readonly ui = inject(UiFeedbackService);
  readonly auth = inject(AuthService);

  readonly visits = signal<Visit[]>([]);
  readonly loading = signal(true);
  readonly properties = signal<PropertySummary[]>([]);
  readonly leads = signal<Lead[]>([]);
  readonly teamMembers = signal<TeamMember[]>([]);
  readonly teamOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Imobiliária (padrão)' },
    ...this.teamMembers().filter((m) => m.active).map((m) => ({ value: m.id, label: m.name })),
  ]);

  isAgencyOwner(): boolean {
    const b = this.auth.broker();
    return !!b && !b.agencyId && (b.plan === 'ENTERPRISE' || b.role === 'ADMIN');
  }
  readonly propertyOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Selecione um imóvel...' },
    ...this.properties().map((p) => ({ value: p.id, label: `${p.code} - ${p.title}` })),
  ]);
  readonly leadOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Visitante avulso' },
    ...this.leads().map((l) => ({ value: l.id, label: `${l.name}${l.phone ? ' (' + l.phone + ')' : ''}` })),
  ]);
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly statusFilter = signal<'ALL' | VisitStatus>('ALL');

  readonly filters: { key: 'ALL' | VisitStatus; label: string }[] = [
    { key: 'ALL', label: 'Todas' },
    { key: 'SCHEDULED', label: 'Agendadas' },
    { key: 'COMPLETED', label: 'Realizadas' },
    { key: 'CANCELLED', label: 'Canceladas' },
  ];

  readonly scheduledCount = computed(() => this.visits().filter((v) => v.status === 'SCHEDULED').length);
  readonly filteredVisits = computed(() => {
    const f = this.statusFilter();
    return f === 'ALL' ? this.visits() : this.visits().filter((v) => v.status === f);
  });

  readonly form = this.fb.nonNullable.group({
    propertyId: ['', Validators.required],
    leadId: [''],
    assignedBrokerId: [''],
    visitorName: ['', Validators.required],
    visitorPhone: [''],
    scheduledAt: ['', Validators.required],
    notes: [''],
  });

  ngOnInit(): void {
    this.loadVisits();
    this.propertyService.list({ size: 100 }).subscribe((res) => this.properties.set(res.content));
    this.leadService.list().subscribe((list) => this.leads.set(list));
    if (this.isAgencyOwner()) {
      this.teamService.list().subscribe((list) => this.teamMembers.set(list));
    }
  }

  loadVisits(): void {
    this.visitService.list().subscribe({
      next: (list) => {
        this.visits.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneBR(input.value);
    input.value = formatted;
    this.form.controls.visitorPhone.setValue(formatted, { emitEvent: false });
  }

  onSelectLead(): void {
    const leadId = this.form.controls.leadId.value;
    const lead = this.leads().find((l) => l.id === leadId);
    if (lead) {
      this.form.patchValue({
        visitorName: lead.name,
        visitorPhone: lead.phone ?? '',
      });
    }
  }

  createVisit(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const isoDate = new Date(raw.scheduledAt).toISOString();

    this.visitService
      .create({
        propertyId: raw.propertyId,
        leadId: raw.leadId || null,
        assignedBrokerId: raw.assignedBrokerId || null,
        visitorName: raw.visitorName,
        visitorPhone: raw.visitorPhone || null,
        scheduledAt: isoDate,
        notes: raw.notes || null,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.form.reset();
          this.showForm.set(false);
          this.ui.success('Visita agendada com sucesso!');
          this.loadVisits();
        },
        error: () => {
          this.saving.set(false);
          this.ui.error('Não foi possível agendar a visita.');
        },
      });
  }

  setStatus(visit: Visit, status: VisitStatus): void {
    this.visitService.updateStatus(visit.id, status).subscribe({
      next: () => {
        this.ui.success(status === 'COMPLETED' ? 'Visita marcada como realizada!' : 'Visita cancelada.');
        this.loadVisits();
      },
      error: () => this.ui.error('Não foi possível atualizar a visita.'),
    });
  }

  async deleteVisit(visit: Visit): Promise<void> {
    const confirmed = await this.ui.confirm({
      title: 'Excluir visita',
      message: `Deseja excluir a visita de ${visit.visitorName} ao imóvel ${visit.propertyCode}?`,
      confirmLabel: 'Excluir',
      danger: true,
    });
    if (!confirmed) return;

    this.visitService.delete(visit.id).subscribe({
      next: () => {
        this.ui.success('Visita excluída.');
        this.loadVisits();
      },
      error: () => this.ui.error('Não foi possível excluir a visita.'),
    });
  }
}
