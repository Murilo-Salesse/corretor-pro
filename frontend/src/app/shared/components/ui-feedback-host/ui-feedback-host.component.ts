import { Component, inject } from '@angular/core';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';

@Component({
  selector: 'app-ui-feedback-host',
  standalone: true,
  template: `
    <!-- Toast Container (top-right) -->
    <div class="fixed top-4 right-4 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      @for (toast of ui.toasts(); track toast.id) {
        <div
          class="pointer-events-auto rounded-sm shadow-lg border bg-white px-4 py-3 flex items-start gap-3 animate-fade-up"
          [class]="
            toast.type === 'success'
              ? 'border-l-4 border-l-emerald-600 border-slate-200'
              : toast.type === 'error'
                ? 'border-l-4 border-l-red-600 border-slate-200'
                : 'border-l-4 border-l-[#CFA041] border-slate-200'
          "
        >
          <span
            class="mt-0.5 shrink-0 text-sm font-bold"
            [class]="
              toast.type === 'success'
                ? 'text-emerald-600'
                : toast.type === 'error'
                  ? 'text-red-600'
                  : 'text-[#CFA041]'
            "
          >
            {{ toast.type === 'success' ? '✓' : toast.type === 'error' ? '!' : 'i' }}
          </span>
          <p class="flex-1 text-sm text-slate-700 leading-snug">{{ toast.message }}</p>
          <button
            type="button"
            (click)="ui.dismissToast(toast.id)"
            class="text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>
      }
    </div>

    <!-- Confirm Modal -->
    @if (ui.activeConfirm(); as modal) {
      <div
        class="fixed inset-0 z-[110] bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
        (click)="ui.resolveConfirm(false)"
      >
        <div
          class="bg-white rounded-sm shadow-2xl border border-slate-200 border-t-4 max-w-md w-full p-6 space-y-4 animate-fade-up"
          [class]="modal.danger ? 'border-t-red-600' : 'border-t-[#CFA041]'"
          (click)="$event.stopPropagation()"
        >
          <div class="space-y-1.5">
            <h3 class="text-lg font-semibold text-[#1B2430]">{{ modal.title }}</h3>
            <p class="text-sm text-slate-600 leading-relaxed">{{ modal.message }}</p>
          </div>

          <div class="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              (click)="ui.resolveConfirm(false)"
              class="px-4 py-2 rounded-sm border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {{ modal.cancelLabel }}
            </button>
            <button
              type="button"
              (click)="ui.resolveConfirm(true)"
              class="px-5 py-2 rounded-sm text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              [class]="modal.danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[#CFA041] hover:bg-[#b88c35]'"
            >
              {{ modal.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class UiFeedbackHostComponent {
  readonly ui = inject(UiFeedbackService);
}
