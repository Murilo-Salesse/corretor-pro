import { Component, input, signal } from '@angular/core';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqRow {
  id: string;
  /** Full loop duration, e.g. '60s'. */
  speed: string;
  direction: 'left' | 'right';
  faqItems: FaqItem[];
}

export interface FaqData {
  mainTitle: string;
  mainSubtitle: string;
  rows: FaqRow[];
}

/**
 * Infinite horizontal FAQ scroller. Each row loops in its own direction/speed,
 * pauses on hover, and expands the answer when a card is clicked.
 */
@Component({
  selector: 'app-faq-scroller',
  standalone: true,
  template: `
    <div class="w-full space-y-10">
      <div class="text-center max-w-2xl mx-auto px-4 reveal">
        <h2 class="text-3xl font-light text-[#1B2430]">{{ data().mainTitle }}</h2>
        <div class="flex flex-col items-center gap-1 my-3">
          <span class="w-16 h-[2px] bg-[#CFA041]"></span>
          <span class="w-8 h-[1px] bg-[#CFA041]/60"></span>
        </div>
        <p class="text-sm text-slate-500">{{ data().mainSubtitle }}</p>
      </div>

      <div class="space-y-5">
        @for (row of data().rows; track row.id) {
          <div class="marquee-mask overflow-hidden py-1">
            <div
              class="marquee-track gap-5"
              [class.is-paused]="openId() !== null && rowHasOpen(row)"
              [style.animation-name]="row.direction === 'left' ? 'marqueeLeft' : 'marqueeRight'"
              [style.animation-duration]="row.speed"
            >
              <!-- Items duplicated so the loop is seamless -->
              @for (copy of [0, 1]; track copy) {
                @for (item of repeated(row.faqItems); track $index) {
                  <button
                    type="button"
                    (click)="toggle(item.id + '-' + copy + '-' + $index)"
                    [attr.aria-expanded]="openId() === item.id + '-' + copy + '-' + $index"
                    class="w-[320px] sm:w-[380px] shrink-0 self-start text-left bg-white border rounded-sm p-5 shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer"
                    [class]="openId() === item.id + '-' + copy + '-' + $index
                      ? 'border-[#CFA041] border-l-4'
                      : 'border-slate-200 hover:border-[#CFA041]/60'"
                  >
                    <div class="flex items-start justify-between gap-3">
                      <span class="text-sm font-semibold text-[#1B2430] leading-snug">{{ item.question }}</span>
                      <span
                        class="shrink-0 h-6 w-6 rounded-sm bg-[#1B2430] text-[#CFA041] flex items-center justify-center text-sm font-bold transition-transform duration-300"
                        [class.rotate-45]="openId() === item.id + '-' + copy + '-' + $index"
                      >
                        +
                      </span>
                    </div>
                    <div
                      class="grid transition-all duration-300 ease-out"
                      [class]="openId() === item.id + '-' + copy + '-' + $index
                        ? 'grid-rows-[1fr] opacity-100 mt-3'
                        : 'grid-rows-[0fr] opacity-0'"
                    >
                      <p class="overflow-hidden text-sm text-slate-600 leading-relaxed whitespace-normal">
                        {{ item.answer }}
                      </p>
                    </div>
                  </button>
                }
              }
            </div>
          </div>
        }
      </div>

      <p class="text-center text-xs text-slate-400 px-4">
        Passe o mouse para pausar • Clique em uma pergunta para ver a resposta
      </p>
    </div>
  `,
})
export class FaqScrollerComponent {
  readonly data = input.required<FaqData>();
  readonly openId = signal<string | null>(null);

  toggle(key: string): void {
    this.openId.update((current) => (current === key ? null : key));
  }

  rowHasOpen(row: FaqRow): boolean {
    const open = this.openId();
    return !!open && row.faqItems.some((i) => open.startsWith(i.id + '-'));
  }

  /** Repeats short rows so each half of the track is wider than the viewport. */
  repeated(items: FaqItem[]): FaqItem[] {
    const minItems = 6;
    if (items.length === 0) return [];
    const times = Math.ceil(minItems / items.length);
    return Array.from({ length: times }, () => items).flat();
  }
}
