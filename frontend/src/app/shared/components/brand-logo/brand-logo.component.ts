import { Component, input } from '@angular/core';

/**
 * Kaza Brand Logo:
 * - Symbol: Minimalist architectural doorway + roof line (#C9A24B gold / #1B2230 navy).
 * - Wordmark: Sora Bold, 4px tracking, with roof-chevron "A"s in brand gold.
 */
@Component({
  selector: 'app-brand-logo',
  standalone: true,
  template: `
    <span class="inline-flex items-center gap-3 select-none">
      <!-- Welcoming Door + Roof Symbol -->
      <svg
        [attr.width]="size() === 'sm' ? 30 : 36"
        [attr.height]="size() === 'sm' ? 30 : 36"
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
          rx="8"
          [attr.fill]="theme() === 'light' ? '#1B2230' : '#FFFFFF'"
          [attr.fill-opacity]="theme() === 'light' ? '1' : '0.08'"
          [attr.stroke]="theme() === 'light' ? '#1B2230' : '#C9A24B'"
          [attr.stroke-opacity]="theme() === 'light' ? '1' : '0.45'"
          stroke-width="1.2"
        />
        <!-- Minimal Roof -->
        <path
          d="M8.5 16.5L18 9L27.5 16.5"
          stroke="#C9A24B"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <!-- Welcoming Doorway -->
        <path
          d="M13 27V16.5C13 15.67 13.67 15 14.5 15H21.5C22.33 15 23 15.67 23 16.5V27"
          [attr.stroke]="theme() === 'light' ? '#FFFFFF' : '#FFFFFF'"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <!-- Threshold -->
        <path
          d="M10.5 27H25.5"
          stroke="#C9A24B"
          stroke-width="2"
          stroke-linecap="round"
        />
        <!-- Door handle dot -->
        <circle cx="20" cy="21.5" r="1.25" fill="#C9A24B" />
      </svg>

      <!-- Sora Bold Wordmark with Roof-Chevron "A"s -->
      <span class="leading-none flex flex-col">
        <span
          class="inline-flex items-baseline font-bold tracking-[4px]"
          style="font-family: 'Sora', 'Plus Jakarta Sans', sans-serif;"
          [class]="(size() === 'sm' ? 'text-[17px]' : 'text-[21px]') + (theme() === 'light' ? ' text-[#1B2230]' : ' text-white')"
        >
          <span>K</span>
          <svg
            [attr.width]="size() === 'sm' ? 14 : 17"
            [attr.height]="size() === 'sm' ? 13 : 16"
            viewBox="0 0 18 16"
            fill="none"
            class="inline-block mr-[4px] -mb-[1px]"
            aria-hidden="true"
          >
            <path
              d="M2.2 14.5L9 2L15.8 14.5"
              [attr.stroke]="theme() === 'light' ? '#9A7420' : '#C9A24B'"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>Z</span>
          <svg
            [attr.width]="size() === 'sm' ? 14 : 17"
            [attr.height]="size() === 'sm' ? 13 : 16"
            viewBox="0 0 18 16"
            fill="none"
            class="inline-block -mb-[1px]"
            aria-hidden="true"
          >
            <path
              d="M2.2 14.5L9 2L15.8 14.5"
              [attr.stroke]="theme() === 'light' ? '#9A7420' : '#C9A24B'"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
        @if (showSubtitle()) {
          <span
            class="block text-[9px] font-semibold tracking-[0.26em] uppercase mt-1"
            [class]="theme() === 'light' ? 'text-[#9A7420]' : 'text-[#C9A24B]'"
          >
            Plataforma Imobiliária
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
