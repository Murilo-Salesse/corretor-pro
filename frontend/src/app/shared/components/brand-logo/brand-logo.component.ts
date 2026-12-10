import { Component, input } from '@angular/core';

/**
 * Clean architectural SVG logo for Kaza (monogram + roof geometry).
 */
@Component({
  selector: 'app-brand-logo',
  standalone: true,
  template: `
    <span class="inline-flex items-center gap-2.5 select-none">
      <svg
        [attr.width]="size() === 'sm' ? 28 : 34"
        [attr.height]="size() === 'sm' ? 28 : 34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="4"
          [attr.fill]="theme() === 'light' ? '#1B2430' : '#FFFFFF'"
        />
        <!-- Architectural roof + K monogram -->
        <path
          d="M8 17.5L18 9.5L28 17.5"
          stroke="#CFA041"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M13 18.5V26.5M13 22.5L22.5 16.5M17.2 19.9L23 26.5"
          [attr.stroke]="theme() === 'light' ? '#FFFFFF' : '#1B2430'"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>

      <span class="leading-none">
        <span
          class="block font-extrabold tracking-[0.14em]"
          [class]="(size() === 'sm' ? 'text-base' : 'text-lg') + (theme() === 'light' ? ' text-[#1B2430]' : ' text-white')"
        >
          KAZA
        </span>
        @if (showSubtitle()) {
          <span class="block text-[9px] font-semibold tracking-[0.24em] text-[#CFA041] uppercase mt-0.5">
            Imóveis
          </span>
        }
      </span>
    </span>
  `,
})
export class BrandLogoComponent {
  readonly theme = input<'light' | 'dark'>('dark');
  readonly size = input<'sm' | 'md'>('md');
  readonly showSubtitle = input<boolean>(false);
}
