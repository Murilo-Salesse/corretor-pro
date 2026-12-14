import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CalendarDays, ChevronLeft, ChevronRight, List, LucideAngularModule } from 'lucide-angular';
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
  imports: [ReactiveFormsModule, DatePipe, AppSelectComponent, AppDatePickerComponent, LucideAngularModule],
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

      <!-- Status Filter + View Mode Toggle -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

        <div class="inline-flex rounded-sm border border-slate-200 bg-white p-0.5 self-start sm:self-auto">
          <button
            type="button"
            (click)="viewMode.set('list')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer transition-colors"
            [class]="viewMode() === 'list' ? 'bg-[#1B2430] text-white' : 'text-slate-600 hover:text-[#1B2430]'"
          >
            <lucide-icon [img]="ListIcon" class="w-3.5 h-3.5" />
            Lista
          </button>
          <button
            type="button"
            (click)="viewMode.set('calendar')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer transition-colors"
            [class]="viewMode() === 'calendar' ? 'bg-[#1B2430] text-white' : 'text-slate-600 hover:text-[#1B2430]'"
          >
            <lucide-icon [img]="CalendarDaysIcon" class="w-3.5 h-3.5" />
            Agenda
          </button>
        </div>
      </div>

      <!-- Visits Content -->
      @if (loading()) {
        <div class="space-y-3 animate-pulse">
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="bg-white border border-slate-200 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="space-y-2 flex-1">
                <div class="flex items-center gap-2">
                  <div class="h-5 w-32 bg-slate-200 rounded-sm"></div>
                  <div class="h-5 w-20 bg-slate-100 rounded-sm"></div>
                </div>
                <div class="h-4 w-48 bg-slate-200 rounded"></div>
                <div class="h-3 w-64 bg-slate-100 rounded"></div>
              </div>
              <div class="flex items-center gap-2">
                <div class="h-8 w-20 bg-slate-200 rounded-sm"></div>
                <div class="h-8 w-20 bg-slate-100 rounded-sm"></div>
              </div>
            </div>
          }
        </div>
      } @else if (viewMode() === 'calendar') {
        <!-- Weekly Calendar View -->
        <div class="bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden">
          <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
            <button
              type="button"
              (click)="goToToday()"
              class="px-3 py-1.5 rounded-sm border border-slate-300 bg-white hover:border-[#CFA041] text-xs font-semibold text-[#1B2430] cursor-pointer"
            >
              Voltar para hoje
            </button>

            <div class="flex items-center gap-2">
              <button
                type="button"
                (click)="shiftWeek(-1)"
                class="p-1.5 rounded-sm border border-slate-300 bg-white hover:border-[#CFA041] text-slate-700 cursor-pointer"
                title="Semana anterior"
              >
                <lucide-icon [img]="ChevronLeftIcon" class="w-4 h-4" />
              </button>
              <span class="text-sm font-semibold text-[#1B2430] min-w-[200px] text-center">
                {{ weekRangeLabel() }}
              </span>
              <button
                type="button"
                (click)="shiftWeek(1)"
                class="p-1.5 rounded-sm border border-slate-300 bg-white hover:border-[#CFA041] text-slate-700 cursor-pointer"
                title="Próxima semana"
              >
                <lucide-icon [img]="ChevronRightIcon" class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div class="overflow-x-auto">
            <div class="min-w-[760px]">
              <!-- Day headers -->
              <div class="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-slate-200 bg-slate-50/40">
                <div class="p-2 text-[11px] font-semibold text-slate-400 text-center">HORA</div>
                @for (day of weekDays(); track day.isoDate) {
                  <div
                    class="p-2.5 text-center border-l border-slate-200"
                    [class]="day.isToday ? 'bg-[#CFA041]/10' : ''"
                  >
                    <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{{ day.shortName }}</div>
                    <div
                      class="text-lg font-semibold mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-full"
                      [class]="day.isToday ? 'bg-[#CFA041] text-white' : 'text-[#1B2430]'"
                    >
                      {{ day.dayNumber }}
                    </div>
                  </div>
                }
              </div>

              <!-- Hour rows -->
              @for (hour of calendarHours; track hour) {
                <div class="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-slate-100 min-h-[58px]">
                  <div class="p-2 text-[11px] font-medium text-slate-400 text-center border-r border-slate-100">
                    {{ hour }}:00
                  </div>
                  @for (day of weekDays(); track day.isoDate) {
                    <div class="p-1 border-l border-slate-100 space-y-1">
                      @for (v of visitsForSlot(day.isoDate, hour); track v.id) {
                        <div
                          class="p-1.5 rounded-sm border-l-3 text-[11px] leading-tight shadow-2xs"
                          [class]="calendarCardClass(v)"
                        >
                          <div class="font-semibold truncate">{{ v.visitorName }}</div>
                          <div class="text-[10px] opacity-80 truncate">{{ v.scheduledAt | date:'HH:mm' }} • {{ v.propertyCode }}</div>
                          @if (v.status === 'SCHEDULED') {
                            <div class="flex items-center gap-1.5 mt-1">
                              <button
                                type="button"
                                (click)="setStatus(v, 'COMPLETED')"
                                class="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                              >
                                ✓ Feita
                              </button>
                              <button
                                type="button"
                                (click)="setStatus(v, 'CANCELLED')"
                                class="text-[10px] text-slate-500 hover:underline cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          </div>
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
  readonly viewMode = signal<'list' | 'calendar'>('list');
  readonly weekStart = signal<Date>(this.getMonday(new Date()));

  readonly CalendarDaysIcon = CalendarDays;
  readonly ListIcon = List;
  readonly ChevronLeftIcon = ChevronLeft;
  readonly ChevronRightIcon = ChevronRight;
  readonly calendarHours = ['08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'];

  readonly weekDays = computed(() => {
    const start = this.weekStart();
    const todayIso = this.toIsoDate(new Date());
    const names = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
    return names.map((shortName, idx) => {
      const d = new Date(start);
      d.setDate(start.getDate() + idx);
      const isoDate = this.toIsoDate(d);
      return { shortName, dayNumber: d.getDate(), isoDate, isToday: isoDate === todayIso };
    });
  });

  readonly weekRangeLabel = computed(() => {
    const start = this.weekStart();
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const fmt = (d: Date) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    return `${fmt(start)} – ${fmt(end)} de ${end.getFullYear()}`;
  });

  goToToday(): void {
    this.weekStart.set(this.getMonday(new Date()));
  }

  shiftWeek(deltaWeeks: number): void {
    const next = new Date(this.weekStart());
    next.setDate(next.getDate() + deltaWeeks * 7);
    this.weekStart.set(next);
  }

  visitsForSlot(isoDate: string, hourStr: string): Visit[] {
    const targetHour = Number(hourStr);
    return this.filteredVisits().filter((v) => {
      const d = new Date(v.scheduledAt);
      if (this.toIsoDate(d) !== isoDate) return false;
      const h = d.getHours();
      if (targetHour === 8 && h < 8) return true;
      if (targetHour === 19 && h >= 19) return true;
      return h === targetHour;
    });
  }

  calendarCardClass(v: Visit): string {
    if (v.status === 'COMPLETED') {
      return 'bg-emerald-50 border-emerald-500 text-emerald-900';
    }
    if (v.status === 'CANCELLED') {
      return 'bg-slate-100 border-slate-400 text-slate-500 line-through';
    }
    const isOverdue = new Date(v.scheduledAt).getTime() < Date.now();
    if (isOverdue) {
      return 'bg-red-50 border-red-500 text-red-900';
    }
    return 'bg-amber-50 border-[#CFA041] text-[#1B2430]';
  }

  private getMonday(date: Date): Date {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    return d;
  }

  private toIsoDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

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
