import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  Building2,
  Calculator,
  Clock,
  ExternalLink,
  Globe,
  Instagram,
  Linkedin,
  LucideAngularModule,
  MapPin,
  MessageCircle,
  Share2,
  Youtube,
} from 'lucide-angular';
import { PublicPortal } from '../../../core/models/property.models';
import { PropertyService } from '../../../core/services/property.service';

@Component({
  selector: 'app-bio-link',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-gradient-to-b from-[#1B2430] via-[#1f2b3a] to-[#111720] text-white flex flex-col items-center px-4 py-10">
      @if (loading()) {
        <div class="w-full max-w-md space-y-5 animate-pulse mt-8">
          <div class="w-24 h-24 rounded-full bg-white/15 mx-auto"></div>
          <div class="h-6 bg-white/15 rounded w-48 mx-auto"></div>
          <div class="h-4 bg-white/10 rounded w-32 mx-auto"></div>
          <div class="space-y-3 pt-4">
            <div class="h-14 bg-white/10 rounded-lg"></div>
            <div class="h-14 bg-white/10 rounded-lg"></div>
            <div class="h-14 bg-white/10 rounded-lg"></div>
          </div>
        </div>
      } @else if (notFound() || !portal()) {
        <div class="w-full max-w-md text-center mt-16 space-y-3">
          <div class="w-14 h-14 rounded-full bg-white/10 text-[#CFA041] mx-auto flex items-center justify-center">
            <lucide-icon [img]="Building2Icon" class="w-7 h-7" />
          </div>
          <h1 class="text-xl font-semibold">Perfil não encontrado</h1>
          <p class="text-sm text-white/60">Verifique o endereço ou entre em contato com o corretor.</p>
        </div>
      } @else {
        @let broker = portal()!.broker;
        @let totalProps = portal()!.properties.totalElements;
        @let accent = broker.primaryColor || '#CFA041';

        <main class="w-full max-w-md flex flex-col items-center animate-fade-up">
          <!-- Share button -->
          <div class="w-full flex justify-end mb-2">
            <button
              type="button"
              (click)="shareBio()"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white/80 transition-colors cursor-pointer"
            >
              <lucide-icon [img]="Share2Icon" class="w-3.5 h-3.5" />
              {{ copied() ? 'Copiado!' : 'Compartilhar' }}
            </button>
          </div>

          <!-- Avatar / Logo -->
          <div
            class="w-28 h-28 rounded-full p-1 shadow-xl mb-4"
            [style.background]="'linear-gradient(135deg, ' + accent + ', #ffffff40)'"
          >
            <div class="w-full h-full rounded-full bg-white overflow-hidden flex items-center justify-center">
              @if (broker.aboutPhotoUrl || broker.logoUrl) {
                <img
                  [src]="broker.aboutPhotoUrl || broker.logoUrl"
                  [alt]="broker.name"
                  class="w-full h-full object-cover"
                />
              } @else {
                <span class="text-3xl font-bold text-[#1B2430]">{{ initials(broker.name) }}</span>
              }
            </div>
          </div>

          <!-- Name & CRECI -->
          <h1 class="text-2xl font-semibold text-center tracking-tight">{{ broker.name }}</h1>
          <div class="flex flex-wrap items-center justify-center gap-2 mt-1.5 text-xs text-white/75">
            @if (broker.creci) {
              <span class="px-2.5 py-0.5 rounded-full bg-white/10 font-medium">CRECI {{ broker.creci }}</span>
            }
            @if (broker.city) {
              <span class="inline-flex items-center gap-1">
                <lucide-icon [img]="MapPinIcon" class="w-3.5 h-3.5 text-[#CFA041]" />
                {{ broker.city }}{{ broker.state ? ' / ' + broker.state : '' }}
              </span>
            }
          </div>

          <!-- Bio -->
          @if (broker.bio) {
            <p class="text-sm text-white/75 text-center mt-4 leading-relaxed max-w-sm">
              {{ broker.bio }}
            </p>
          }

          <!-- Action Buttons -->
          <div class="w-full space-y-3 mt-7">
            <!-- Portal / Catálogo -->
            <a
              [routerLink]="['/corretor', broker.slug || broker.id]"
              class="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-xl text-white font-semibold shadow-lg hover:scale-[1.01] transition-transform"
              [style.background-color]="accent"
            >
              <span class="flex items-center gap-3">
                <lucide-icon [img]="Building2Icon" class="w-5 h-5" />
                <span>
                  <span class="block text-sm font-semibold leading-tight">Ver Catálogo de Imóveis</span>
                  <span class="block text-[11px] font-normal text-white/85">
                    {{ totalProps }} imóvel(is) disponível(is)
                  </span>
                </span>
              </span>
              <lucide-icon [img]="ExternalLinkIcon" class="w-4 h-4 opacity-80" />
            </a>

            <!-- WhatsApp -->
            @if (broker.phone) {
              <a
                [href]="whatsappUrl(broker.phone, 'Olá ' + broker.name + '! Vim pelo seu link na bio e gostaria de conversar sobre imóveis.')"
                target="_blank"
                rel="noopener noreferrer"
                class="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-md hover:scale-[1.01] transition-all"
              >
                <span class="flex items-center gap-3">
                  <lucide-icon [img]="MessageCircleIcon" class="w-5 h-5" />
                  <span>
                    <span class="block text-sm font-semibold leading-tight">Falar no WhatsApp</span>
                    <span class="block text-[11px] font-normal text-white/85">Atendimento direto</span>
                  </span>
                </span>
                <lucide-icon [img]="ExternalLinkIcon" class="w-4 h-4 opacity-80" />
              </a>

              <!-- Simular Financiamento -->
              <a
                [href]="whatsappUrl(broker.phone, 'Olá ' + broker.name + '! Gostaria de fazer uma simulação de financiamento imobiliário.')"
                target="_blank"
                rel="noopener noreferrer"
                class="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold hover:scale-[1.01] transition-all"
              >
                <span class="flex items-center gap-3">
                  <lucide-icon [img]="CalculatorIcon" class="w-5 h-5 text-[#CFA041]" />
                  <span>
                    <span class="block text-sm font-semibold leading-tight">Simular Financiamento</span>
                    <span class="block text-[11px] font-normal text-white/70">Receba uma análise personalizada</span>
                  </span>
                </span>
                <lucide-icon [img]="ExternalLinkIcon" class="w-4 h-4 opacity-60" />
              </a>
            }

            <!-- Website -->
            @if (broker.website) {
              <a
                [href]="ensureUrl(broker.website)"
                target="_blank"
                rel="noopener noreferrer"
                class="w-full flex items-center justify-between gap-3 px-5 py-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold hover:scale-[1.01] transition-all"
              >
                <span class="flex items-center gap-3">
                  <lucide-icon [img]="GlobeIcon" class="w-5 h-5 text-[#CFA041]" />
                  <span class="text-sm font-semibold">Acessar Site Oficial</span>
                </span>
                <lucide-icon [img]="ExternalLinkIcon" class="w-4 h-4 opacity-60" />
              </a>
            }
          </div>

          <!-- Social Media Icons -->
          @if (broker.instagram || broker.facebook || broker.youtube || broker.linkedin || broker.tiktok) {
            <div class="flex items-center justify-center gap-3 mt-8">
              @if (broker.instagram) {
                <a
                  [href]="socialUrl('instagram', broker.instagram)"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Instagram"
                  class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                >
                  <lucide-icon [img]="InstagramIcon" class="w-5 h-5" />
                </a>
              }
              @if (broker.youtube) {
                <a
                  [href]="socialUrl('youtube', broker.youtube)"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="YouTube"
                  class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                >
                  <lucide-icon [img]="YoutubeIcon" class="w-5 h-5" />
                </a>
              }
              @if (broker.linkedin) {
                <a
                  [href]="socialUrl('linkedin', broker.linkedin)"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="LinkedIn"
                  class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                >
                  <lucide-icon [img]="LinkedinIcon" class="w-5 h-5" />
                </a>
              }
              @if (broker.facebook) {
                <a
                  [href]="socialUrl('facebook', broker.facebook)"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Facebook"
                  class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-sm font-bold transition-colors"
                >
                  f
                </a>
              }
              @if (broker.tiktok) {
                <a
                  [href]="socialUrl('tiktok', broker.tiktok)"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="TikTok"
                  class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-xs font-bold transition-colors"
                >
                  TT
                </a>
              }
            </div>
          }

          <!-- Business Hours -->
          @if (broker.businessHours) {
            <div class="mt-6 flex items-center gap-1.5 text-xs text-white/50 text-center">
              <lucide-icon [img]="ClockIcon" class="w-3.5 h-3.5" />
              <span>{{ broker.businessHours }}</span>
            </div>
          }

          <!-- Footer -->
          <footer class="mt-10 pt-6 border-t border-white/10 w-full text-center text-[11px] text-white/40">
            Powered by <span class="text-[#CFA041] font-semibold tracking-widest">KAZA</span>
          </footer>
        </main>
      }
    </div>
  `,
})
export class BioLinkComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);

  readonly Building2Icon = Building2;
  readonly MessageCircleIcon = MessageCircle;
  readonly CalculatorIcon = Calculator;
  readonly GlobeIcon = Globe;
  readonly InstagramIcon = Instagram;
  readonly YoutubeIcon = Youtube;
  readonly LinkedinIcon = Linkedin;
  readonly MapPinIcon = MapPin;
  readonly ClockIcon = Clock;
  readonly ExternalLinkIcon = ExternalLink;
  readonly Share2Icon = Share2;

  readonly portal = signal<PublicPortal | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly copied = signal(false);

  ngOnInit(): void {
    const brokerId = this.route.snapshot.paramMap.get('brokerId');
    if (!brokerId) {
      this.notFound.set(true);
      this.loading.set(false);
      return;
    }

    this.propertyService.getPublicPortal(brokerId, { size: 1 }).subscribe({
      next: (res) => {
        this.portal.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.notFound.set(true);
        this.loading.set(false);
      },
    });
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  whatsappUrl(phone: string, text: string): string {
    const digits = phone.replace(/\D/g, '');
    const number = digits.startsWith('55') ? digits : `55${digits}`;
    return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  }

  ensureUrl(raw: string): string {
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    return `https://${raw}`;
  }

  socialUrl(platform: string, handle: string): string {
    if (handle.startsWith('http://') || handle.startsWith('https://')) return handle;
    const clean = handle.replace(/^@/, '');
    switch (platform) {
      case 'instagram':
        return `https://instagram.com/${clean}`;
      case 'facebook':
        return `https://facebook.com/${clean}`;
      case 'youtube':
        return `https://youtube.com/@${clean}`;
      case 'linkedin':
        return `https://linkedin.com/in/${clean}`;
      case 'tiktok':
        return `https://tiktok.com/@${clean}`;
      default:
        return this.ensureUrl(handle);
    }
  }

  shareBio(): void {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: this.portal()?.broker.name || 'BioLink', url }).catch(() => {});
      return;
    }
    navigator.clipboard.writeText(url);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }
}
