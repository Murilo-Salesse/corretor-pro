import { Component, ElementRef, HostListener, Input, computed, forwardRef, inject, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Calendar, ChevronLeft, ChevronRight, LucideAngularModule } from 'lucide-angular';

interface CalendarDay {
  date: Date;
  day: number;
  inMonth: boolean;
  iso: string;
}

@Component({
  selector: 'app-date-picker',
  standalone: true,
  imports: [LucideAngularModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppDatePickerComponent),
      multi: true,
    },
  ],
  template: `
    <div class="relative w-full">
      <button
        type="button"
        [disabled]="disabled()"
        (click)="toggle()"
        class="w-full h-10 px-3 rounded-sm border bg-white text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-50"
        [class]="open() ? 'border-[#CFA041] ring-2 ring-[#CFA041]/15' : 'border-slate-300 hover:border-slate-400'"
      >
        <span class="truncate" [class]="displayValue() ? 'text-[#1B2430]' : 'text-slate-400'">
          {{ displayValue() || placeholder }}
        </span>
        <lucide-icon [img]="Calendar" class="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      @if (open()) {
        <div class="absolute z-50 mt-1 w-72 bg-white border border-slate-200 rounded-sm shadow-xl p-3.5 space-y-3">
          <!-- Month Header -->
          <div class="flex items-center justify-between">
            <button
              type="button"
              (click)="prevMonth()"
              class="h-7 w-7 rounded-sm hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <lucide-icon [img]="ChevronLeft" class="w-4 h-4" />
            </button>
            <span class="text-xs font-bold uppercase tracking-wider text-[#1B2430]">
              {{ monthTitle() }}
            </span>
            <button
              type="button"
              (click)="nextMonth()"
              class="h-7 w-7 rounded-sm hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <lucide-icon [img]="ChevronRight" class="w-4 h-4" />
            </button>
          </div>

          <!-- Weekdays -->
          <div class="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400">
            @for (wd of weekdays; track wd) {
              <span>{{ wd }}</span>
            }
          </div>

          <!-- Days Grid -->
          <div class="grid grid-cols-7 gap-1 text-center">
            @for (cell of calendarDays(); track cell.iso) {
              <button
                type="button"
                (click)="pickDate(cell.iso)"
                class="h-8 w-8 mx-auto rounded-sm text-xs font-medium transition-colors cursor-pointer flex items-center justify-center"
                [class]="
                  selectedIso() === cell.iso
                    ? 'bg-[#1B2430] text-[#CFA041] font-bold'
                    : cell.inMonth
                      ? (cell.iso === todayIso ? 'border border-[#CFA041] text-[#1B2430] hover:bg-amber-50' : 'text-slate-700 hover:bg-slate-100')
                      : 'text-slate-300 hover:bg-slate-50'
                "
              >
                {{ cell.day }}
              </button>
            }
          </div>

          @if (includeTime) {
            <div class="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-slate-600">Horário:</span>
              <div class="flex items-center gap-1">
                <select
                  [value]="selectedHour()"
                  (change)="onHourChange($event)"
                  class="h-8 px-2 rounded-sm border border-slate-300 text-xs bg-white text-[#1B2430]"
                >
                  @for (h of hours; track h) {
                    <option [value]="h">{{ h }}</option>
                  }
                </select>
                <span class="text-xs font-bold text-slate-400">:</span>
                <select
                  [value]="selectedMinute()"
                  (change)="onMinuteChange($event)"
                  class="h-8 px-2 rounded-sm border border-slate-300 text-xs bg-white text-[#1B2430]"
                >
                  @for (m of minutes; track m) {
                    <option [value]="m">{{ m }}</option>
                  }
                </select>
              </div>
            </div>
          }

          <!-- Footer -->
          <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              (click)="pickToday()"
              class="text-xs font-semibold text-[#CFA041] hover:underline cursor-pointer"
            >
              Hoje
            </button>
            <button
              type="button"
              (click)="open.set(false)"
              class="px-2.5 py-1 rounded-sm bg-[#1B2430] text-white text-[11px] font-semibold uppercase cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class AppDatePickerComponent implements ControlValueAccessor {
  private readonly host = inject(ElementRef);

  @Input() placeholder = 'Selecionar data...';
  @Input() includeTime = false;

  readonly Calendar = Calendar;
  readonly ChevronLeft = ChevronLeft;
  readonly ChevronRight = ChevronRight;

  readonly weekdays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
  readonly monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];
  readonly hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  readonly minutes = ['00', '15', '30', '45'];
  readonly todayIso = this.toIso(new Date());

  readonly open = signal(false);
  readonly disabled = signal(false);
  readonly viewYear = signal(new Date().getFullYear());
  readonly viewMonth = signal(new Date().getMonth());
  readonly selectedIso = signal<string>('');
  readonly selectedHour = signal<string>('10');
  readonly selectedMinute = signal<string>('00');

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  readonly monthTitle = computed(() => `${this.monthNames[this.viewMonth()]} ${this.viewYear()}`);

  readonly calendarDays = computed<CalendarDay[]>(() => {
    const year = this.viewYear();
    const month = this.viewMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay();
    const startDate = new Date(year, month, 1 - startWeekday);

    const days: CalendarDay[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
      days.push({
        date: d,
        day: d.getDate(),
        inMonth: d.getMonth() === month,
        iso: this.toIso(d),
      });
    }
    return days;
  });

  displayValue(): string {
    const iso = this.selectedIso();
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    if (!y || !m || !d) return iso;
    return this.includeTime
      ? `${d}/${m}/${y} às ${this.selectedHour()}:${this.selectedMinute()}`
      : `${d}/${m}/${y}`;
  }

  toggle(): void {
    if (this.disabled()) return;
    this.open.update((v) => !v);
    if (!this.open()) this.onTouched();
  }

  prevMonth(): void {
    if (this.viewMonth() === 0) {
      this.viewMonth.set(11);
      this.viewYear.update((y) => y - 1);
    } else {
      this.viewMonth.update((m) => m - 1);
    }
  }

  nextMonth(): void {
    if (this.viewMonth() === 11) {
      this.viewMonth.set(0);
      this.viewYear.update((y) => y + 1);
    } else {
      this.viewMonth.update((m) => m + 1);
    }
  }

  pickDate(iso: string): void {
    this.selectedIso.set(iso);
    const [y, m] = iso.split('-').map(Number);
    if (y && m) {
      this.viewYear.set(y);
      this.viewMonth.set(m - 1);
    }
    this.emitValue();
    if (!this.includeTime) {
      this.open.set(false);
    }
  }

  pickToday(): void {
    this.pickDate(this.todayIso);
  }

  onHourChange(event: Event): void {
    this.selectedHour.set((event.target as HTMLSelectElement).value);
    this.emitValue();
  }

  onMinuteChange(event: Event): void {
    this.selectedMinute.set((event.target as HTMLSelectElement).value);
    this.emitValue();
  }

  private emitValue(): void {
    const iso = this.selectedIso();
    if (!iso) {
      this.onChange('');
      return;
    }
    const out = this.includeTime ? `${iso}T${this.selectedHour()}:${this.selectedMinute()}` : iso;
    this.onChange(out);
    this.onTouched();
  }

  writeValue(val: string | null | undefined): void {
    if (!val) {
      this.selectedIso.set('');
      return;
    }
    const [datePart, timePart] = val.split('T');
    this.selectedIso.set(datePart);
    const [y, m] = datePart.split('-').map(Number);
    if (y && m) {
      this.viewYear.set(y);
      this.viewMonth.set(m - 1);
    }
    if (timePart) {
      const [h, min] = timePart.split(':');
      if (h) this.selectedHour.set(h.padStart(2, '0'));
      if (min) this.selectedMinute.set(min.slice(0, 2).padStart(2, '0'));
    }
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  private toIso(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  @HostListener('document:click', ['$event'])
  onDocClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target)) {
      this.open.set(false);
      this.onTouched();
    }
  }
}
