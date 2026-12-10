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

    <!-- Plan Upgrade Modal -->
    @if (ui.upgradeModalFeature(); as feature) {
      <div
        class="fixed inset-0 z-[115] bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4"
        (click)="ui.closeUpgradeModal()"
      >
        <div
          class="bg-white rounded-sm shadow-2xl border border-slate-200 border-t-4 border-t-[#CFA041] max-w-md w-full p-6 space-y-5 animate-fade-up"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-start justify-between gap-3">
            <div>
              <span class="px-2 py-0.5 rounded-sm bg-[#CFA041]/15 text-[#9c7422] text-[10px] font-bold uppercase tracking-widest">
                Plano Profissional
              </span>
              <h3 class="text-xl font-semibold text-[#1B2430] mt-2">Desbloqueie {{ feature }}</h3>
            </div>
            <button type="button" (click)="ui.closeUpgradeModal()" class="text-slate-400 hover:text-slate-700 cursor-pointer">✕</button>
          </div>

          <p class="text-sm text-slate-600 leading-relaxed">
            No plano <strong>Profissional (R$ 99/mês)</strong> você libera todos os recursos avançados da Kaza:
          </p>

          <ul class="space-y-2 text-sm text-slate-700">
            <li class="flex items-center gap-2"><span class="text-[#CFA041] font-bold">✓</span> Portal White-label (sua logo, banner, cor e link próprio)</li>
            <li class="flex items-center gap-2"><span class="text-[#CFA041] font-bold">✓</span> Match automático de clientes × imóveis</li>
            <li class="flex items-center gap-2"><span class="text-[#CFA041] font-bold">✓</span> Geração de descrição de anúncios com IA</li>
            <li class="flex items-center gap-2"><span class="text-[#CFA041] font-bold">✓</span> Imóveis e fotos ilimitados</li>
          </ul>

          <div class="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              (click)="ui.closeUpgradeModal()"
              class="px-4 py-2 rounded-sm border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Agora não
            </button>
            <a
              href="https://wa.me/5518999990000?text=Ol%C3%A1!%20Quero%20fazer%20upgrade%20para%20o%20Plano%20Profissional%20da%20Kaza."
              target="_blank"
              rel="noopener"
              (click)="ui.closeUpgradeModal()"
              class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Quero fazer upgrade
            </a>
          </div>
        </div>
      </div>
    }
  `,
})
export class UiFeedbackHostComponent {
  readonly ui = inject(UiFeedbackService);
}
