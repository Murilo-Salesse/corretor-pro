import { Component, ElementRef, HostListener, Input, forwardRef, inject, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Check, ChevronDown, LucideAngularModule } from 'lucide-angular';

export interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-select',
  standalone: true,
  imports: [LucideAngularModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppSelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="relative w-full">
      <button
        type="button"
        [disabled]="disabled()"
        (click)="toggle()"
        class="w-full h-10 px-3 rounded-sm border bg-white text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        [class]="open() ? 'border-[#CFA041] ring-2 ring-[#CFA041]/15' : 'border-slate-300 hover:border-slate-400'"
      >
        <span class="truncate" [class]="selectedLabel() ? 'text-[#1B2430]' : 'text-slate-400'">
          {{ selectedLabel() || placeholder }}
        </span>
        <lucide-icon
          [img]="ChevronDown"
          class="w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150"
          [class.rotate-180]="open()"
        />
      </button>

      @if (open()) {
        <div class="absolute left-0 top-full z-50 mt-1 w-full bg-white border border-slate-200 rounded-sm shadow-xl py-1 max-h-60 overflow-y-auto">
          @for (opt of options; track opt.value) {
            <button
              type="button"
              (click)="select(opt.value)"
              class="w-full px-3 py-2 text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
              [class]="value() === opt.value
                ? 'bg-[#CFA041]/10 text-[#1B2430] font-semibold'
                : 'text-slate-700 hover:bg-slate-50'"
            >
              <span class="truncate">{{ opt.label }}</span>
              @if (value() === opt.value) {
                <lucide-icon [img]="Check" class="w-4 h-4 text-[#CFA041] shrink-0" />
              }
            </button>
          } @empty {
            <div class="px-3 py-2 text-xs text-slate-400">Nenhuma opção disponível</div>
          }
        </div>
      }
    </div>
  `,
})
export class AppSelectComponent implements ControlValueAccessor {
  private readonly host = inject(ElementRef);

  @Input() options: SelectOption[] = [];
  @Input() placeholder = 'Selecione...';

  readonly ChevronDown = ChevronDown;
  readonly Check = Check;

  readonly open = signal(false);
  readonly value = signal<string>('');
  readonly disabled = signal(false);

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  selectedLabel(): string {
    const found = this.options.find((o) => o.value === this.value());
    return found ? found.label : '';
  }

  toggle(): void {
    if (this.disabled()) return;
    this.open.update((v) => !v);
    if (!this.open()) this.onTouched();
  }

  select(val: string): void {
    this.value.set(val);
    this.onChange(val);
    this.onTouched();
    this.open.set(false);
  }

  writeValue(val: string | null | undefined): void {
    this.value.set(val ?? '');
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

  @HostListener('document:click', ['$event'])
  onDocClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target)) {
      this.open.set(false);
      this.onTouched();
    }
  }
}
