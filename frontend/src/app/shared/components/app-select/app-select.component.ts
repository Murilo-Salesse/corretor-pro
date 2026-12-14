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
        <div
          class="fixed z-[9999] bg-white border border-slate-200 rounded-sm shadow-xl py-1 max-h-60 overflow-y-auto"
          [style.top.px]="dropdownTop()"
          [style.left.px]="dropdownLeft()"
          [style.width.px]="dropdownWidth()"
        >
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
  readonly dropdownTop = signal(0);
  readonly dropdownLeft = signal(0);
  readonly dropdownWidth = signal(200);

  private onChange: (v: string) => void = () => {};
  private onTouched: () => void = () => {};

  selectedLabel(): string {
    const found = this.options.find((o) => o.value === this.value());
    return found ? found.label : '';
  }

  toggle(): void {
    if (this.disabled()) return;
    const next = !this.open();
    if (next) {
      this.updatePosition();
    } else {
      this.onTouched();
    }
    this.open.set(next);
  }

  private updatePosition(): void {
    const rect = this.host.nativeElement.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const menuHeight = Math.min(this.options.length * 38 + 12, 240);
    const openUp = spaceBelow < menuHeight && rect.top > menuHeight;
    this.dropdownTop.set(openUp ? Math.max(8, rect.top - menuHeight - 4) : rect.bottom + 4);
    this.dropdownLeft.set(rect.left);
    this.dropdownWidth.set(rect.width);
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (this.open()) this.updatePosition();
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
