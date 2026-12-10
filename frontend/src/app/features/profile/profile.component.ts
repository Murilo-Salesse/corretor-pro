import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProblemDetail } from '../../core/models/auth.models';
import { AuthService } from '../../core/services/auth.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { UploadService } from '../../core/services/upload.service';
import { formatPhoneBR } from '../../core/utils/phone-mask.util';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, RouterLink],
  template: `
    <div class="max-w-5xl mx-auto space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Meu Perfil &amp; Portal</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">Configure seus dados pessoais e tudo o que aparece no seu portal público</span>
          </div>
        </div>

        @if (auth.broker(); as broker) {
          <a
            [routerLink]="['/corretor', broker.slug || broker.id]"
            target="_blank"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Ver meu portal ↗
          </a>
        }
      </div>

      <!-- Profile Tabs -->
      <div class="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          (click)="activeTab.set('personal')"
          class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'personal'
            ? 'border-[#CFA041] text-[#1B2430] bg-white'
            : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          Dados Pessoais &amp; Horário
        </button>
        <button
          type="button"
          (click)="activeTab.set('portal')"
          class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'portal'
            ? 'border-[#CFA041] text-[#1B2430] bg-white'
            : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          Portal Público
        </button>
      </div>

      <form [formGroup]="form" (ngSubmit)="save()" class="bg-white border border-slate-200 rounded-sm shadow-xs p-6 sm:p-8 space-y-8">
        @if (activeTab() === 'personal') {
          <!-- TAB 1: Dados Pessoais & Horário -->
          <section class="space-y-4">
            <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430] border-b border-slate-100 pb-2">
              Dados Profissionais
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Nome / Imobiliária *</label>
                <input formControlName="name" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">CRECI</label>
                <input formControlName="creci" placeholder="Ex: 12345-F" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">WhatsApp / Telefone</label>
                <input formControlName="phone" (input)="onPhoneInput($event)" maxlength="15" placeholder="(18) 99999-9999" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Instagram</label>
                <input formControlName="instagram" placeholder="@seuinstagram" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Cidade de Atuação</label>
                <input formControlName="city" placeholder="Ex: Birigui" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Estado (UF)</label>
                <input formControlName="state" (input)="onUfInput($event)" maxlength="2" placeholder="SP" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm uppercase focus:outline-none focus:border-[#CFA041]" />
              </div>
            </div>
          </section>

          <!-- Structured Business Hours (Multi-select weekdays + hour selects) -->
          <section class="space-y-4">
            <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430] border-b border-slate-100 pb-2">
              Horário de Funcionamento
            </h2>

            <div class="space-y-3">
              <div class="space-y-1.5">
                <label class="text-xs font-semibold uppercase text-slate-600">Dias da semana</label>
                <div class="flex flex-wrap gap-2">
                  @for (day of weekdayOptions; track day) {
                    <button
                      type="button"
                      (click)="toggleWeekday(day)"
                      class="px-3.5 py-2 rounded-sm text-xs font-semibold border transition-colors cursor-pointer"
                      [class]="selectedDays().includes(day)
                        ? 'bg-[#1B2430] text-[#CFA041] border-[#1B2430]'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-[#CFA041]'"
                    >
                      {{ day }}
                    </button>
                  }
                </div>
              </div>

              @if (hasWeekdaySelected()) {
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-slate-600">Seg a Sex — Abre às</label>
                    <select [(ngModel)]="openTime" [ngModelOptions]="{ standalone: true }" (ngModelChange)="syncBusinessHours()" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm bg-white">
                      @for (t of timeOptions; track t) {
                        <option [value]="t">{{ t }}</option>
                      }
                    </select>
                  </div>
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-slate-600">Seg a Sex — Fecha às</label>
                    <select [(ngModel)]="closeTime" [ngModelOptions]="{ standalone: true }" (ngModelChange)="syncBusinessHours()" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm bg-white">
                      @for (t of timeOptions; track t) {
                        <option [value]="t">{{ t }}</option>
                      }
                    </select>
                  </div>
                </div>
              }

              @if (hasWeekendSelected()) {
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md pt-2 border-t border-slate-100">
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-[#CFA041]">Fim de semana — Abre às</label>
                    <select [(ngModel)]="weekendOpenTime" [ngModelOptions]="{ standalone: true }" (ngModelChange)="syncBusinessHours()" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm bg-white">
                      @for (t of timeOptions; track t) {
                        <option [value]="t">{{ t }}</option>
                      }
                    </select>
                  </div>
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-[#CFA041]">Fim de semana — Fecha às</label>
                    <select [(ngModel)]="weekendCloseTime" [ngModelOptions]="{ standalone: true }" (ngModelChange)="syncBusinessHours()" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm bg-white">
                      @for (t of timeOptions; track t) {
                        <option [value]="t">{{ t }}</option>
                      }
                    </select>
                  </div>
                </div>
              }

              @if (form.controls.businessHours.value) {
                <div class="text-xs text-slate-600 bg-[#F6F7F9] border border-slate-200 rounded-sm px-3.5 py-2 inline-block">
                  Prévia no portal: <strong class="text-[#1B2430]">{{ form.controls.businessHours.value }}</strong>
                </div>
              }
            </div>
          </section>
        } @else {
          <!-- TAB 2: Portal Público (Sobre + White-label) -->
          <section class="space-y-4">
            <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430] border-b border-slate-100 pb-2">
              Página "Sobre" do Portal Público
            </h2>
            <div class="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div class="md:col-span-4 space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Ano de início (badge "Desde ...")</label>
                <input type="number" formControlName="startedYear" min="1950" max="2026" placeholder="Ex: 2010" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                <p class="text-[11px] text-slate-400">Exibe o selo "📅 Desde {{ form.controls.startedYear.value || 2010 }}" no Sobre.</p>
              </div>

              <div class="md:col-span-8 space-y-2">
                <label class="text-xs font-semibold uppercase text-slate-600">Foto da página "Sobre"</label>
                <div class="flex gap-2">
                  <input formControlName="aboutPhotoUrl" placeholder="URL da foto ou envie um arquivo" class="flex-1 h-11 px-3 rounded-sm border border-slate-300 text-sm" />
                  <label class="h-11 px-4 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold uppercase flex items-center cursor-pointer shrink-0">
                    {{ uploadingAboutPhoto() ? '...' : '↑ Enviar' }}
                    <input type="file" accept="image/*" class="hidden" (change)="onUploadFile($event, 'aboutPhotoUrl')" />
                  </label>
                </div>
                @if (form.controls.aboutPhotoUrl.value) {
                  <img [src]="form.controls.aboutPhotoUrl.value" alt="Foto Sobre preview" class="h-28 w-28 object-cover rounded-md border border-slate-200" />
                }
              </div>

              <div class="md:col-span-12 space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Texto de Apresentação (Sobre)</label>
                <textarea formControlName="bio" rows="5" placeholder="Conte sua trajetória no mercado imobiliário, diferenciais e região de atuação..." class="w-full p-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"></textarea>
              </div>
            </div>
          </section>

          <!-- White-label Branding (PRO / ENTERPRISE only) -->
          <section class="space-y-4">
            <div class="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">
                Identidade Visual (White-label)
              </h2>
              @if (isEssential()) {
                <span class="px-2.5 py-0.5 rounded-sm bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold uppercase tracking-wider">
                  🔒 Plano Profissional
                </span>
              }
            </div>

            @if (isEssential()) {
              <div class="rounded-sm bg-[#F6F7F9] border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="text-sm text-slate-600 space-y-1">
                  <p class="font-semibold text-[#1B2430]">Seu plano atual é o Essencial.</p>
                  <p class="text-xs leading-relaxed">
                    Para personalizar <strong>logo, banner, cor de destaque e link amigável</strong>, mude para o plano <strong>Profissional</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  (click)="ui.openUpgradeModal('a personalização do seu portal')"
                  class="shrink-0 px-4 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Melhorar plano →
                </button>
              </div>
            } @else {
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Link personalizado (/corretor/...)</label>
                  <input formControlName="slug" placeholder="ex: joao-imoveis" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
                  <p class="text-[11px] text-slate-400">Apenas letras minúsculas, números e hífen.</p>
                </div>

                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Cor de Destaque</label>
                  <div class="flex items-center gap-3">
                    <input type="color" formControlName="primaryColor" class="h-11 w-16 rounded-sm border border-slate-300 cursor-pointer" />
                    <input formControlName="primaryColor" class="flex-1 h-11 px-3 rounded-sm border border-slate-300 text-sm uppercase" />
                  </div>
                </div>

                <div class="space-y-2">
                  <label class="text-xs font-semibold uppercase text-slate-600">Logo</label>
                  <div class="flex gap-2">
                    <input formControlName="logoUrl" placeholder="URL da logo ou envie um arquivo" class="flex-1 h-10 px-3 rounded-sm border border-slate-300 text-sm" />
                    <label class="h-10 px-3.5 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold uppercase flex items-center cursor-pointer">
                      {{ uploadingLogo() ? '...' : 'Enviar' }}
                      <input type="file" accept="image/*" class="hidden" (change)="onUploadFile($event, 'logoUrl')" />
                    </label>
                  </div>
                  @if (form.controls.logoUrl.value) {
                    <img [src]="form.controls.logoUrl.value" alt="Logo preview" class="h-14 object-contain border border-slate-200 rounded-sm p-1 bg-slate-50" />
                  }
                </div>

                <div class="space-y-2">
                  <label class="text-xs font-semibold uppercase text-slate-600">Banner de Capa do Portal</label>
                  <div class="flex gap-2">
                    <input formControlName="bannerUrl" placeholder="URL do banner ou envie um arquivo" class="flex-1 h-10 px-3 rounded-sm border border-slate-300 text-sm" />
                    <label class="h-10 px-3.5 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-xs font-semibold uppercase flex items-center cursor-pointer">
                      {{ uploadingBanner() ? '...' : 'Enviar' }}
                      <input type="file" accept="image/*" class="hidden" (change)="onUploadFile($event, 'bannerUrl')" />
                    </label>
                  </div>
                  @if (form.controls.bannerUrl.value) {
                    <img [src]="form.controls.bannerUrl.value" alt="Banner preview" class="h-20 w-full object-cover border border-slate-200 rounded-sm" />
                  }
                </div>
              </div>
            }
          </section>
        }

        <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <a routerLink="/change-password" class="px-4 py-2.5 rounded-sm border border-slate-300 text-slate-700 text-xs font-semibold uppercase tracking-wider hover:bg-slate-50">
            Alterar senha
          </a>
          <button
            type="submit"
            [disabled]="saving() || form.invalid"
            class="px-6 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            {{ saving() ? 'Salvando...' : 'Salvar Alterações' }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly uploadService = inject(UploadService);
  readonly ui = inject(UiFeedbackService);
  readonly auth = inject(AuthService);

  readonly activeTab = signal<'personal' | 'portal'>('personal');
  readonly saving = signal(false);
  readonly uploadingLogo = signal(false);
  readonly uploadingBanner = signal(false);
  readonly uploadingAboutPhoto = signal(false);

  readonly weekdayOptions = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  readonly timeOptions = [
    '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '17:30', '18:00', '18:30', '19:00', '20:00', '21:00', '22:00',
  ];

  readonly selectedDays = signal<string[]>(['Seg', 'Ter', 'Qua', 'Qui', 'Sex']);
  openTime = '08:30';
  closeTime = '18:00';
  weekendOpenTime = '09:00';
  weekendCloseTime = '12:00';

  readonly form = this.fb.group({
    name: ['', Validators.required],
    phone: [''],
    creci: [''],
    slug: ['', Validators.pattern(/^[a-z0-9-]*$/)],
    logoUrl: [''],
    bannerUrl: [''],
    primaryColor: ['#CFA041'],
    bio: [''],
    instagram: [''],
    city: [''],
    state: [''],
    businessHours: [''],
    aboutPhotoUrl: [''],
    startedYear: [null as number | null],
  });

  isEssential(): boolean {
    return this.auth.broker()?.plan === 'ESSENTIAL';
  }

  ngOnInit(): void {
    this.auth.refreshMe().subscribe((b) => {
      this.form.patchValue({
        name: b.name,
        phone: b.phone ? formatPhoneBR(b.phone) : '',
        creci: b.creci ?? '',
        slug: b.slug ?? '',
        logoUrl: b.logoUrl ?? '',
        bannerUrl: b.bannerUrl ?? '',
        primaryColor: b.primaryColor || '#CFA041',
        bio: b.bio ?? '',
        instagram: b.instagram ?? '',
        city: b.city ?? '',
        state: b.state ?? '',
        businessHours: b.businessHours ?? '',
        aboutPhotoUrl: b.aboutPhotoUrl ?? '',
        startedYear: b.startedYear,
      });
      this.parseExistingHours(b.businessHours);
    });
  }

  hasWeekdaySelected(): boolean {
    return ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'].some((d) => this.selectedDays().includes(d));
  }

  hasWeekendSelected(): boolean {
    return this.selectedDays().includes('Sáb') || this.selectedDays().includes('Dom');
  }

  toggleWeekday(day: string): void {
    this.selectedDays.update((list) =>
      list.includes(day) ? list.filter((d) => d !== day) : [...list, day],
    );
    this.syncBusinessHours();
  }

  syncBusinessHours(): void {
    const parts: string[] = [];
    const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'].filter((d) => this.selectedDays().includes(d));
    if (weekdays.length > 0) {
      const label = weekdays.length === 5 ? 'Seg. a Sex.' : weekdays.join(', ');
      parts.push(`${label}: ${this.openTime} às ${this.closeTime}`);
    }

    const weekend = ['Sáb', 'Dom'].filter((d) => this.selectedDays().includes(d));
    if (weekend.length > 0) {
      const label = weekend.length === 2 ? 'Sáb. e Dom.' : `${weekend[0]}.`;
      parts.push(`${label}: ${this.weekendOpenTime} às ${this.weekendCloseTime}`);
    }

    this.form.controls.businessHours.setValue(parts.join(' • '));
  }

  private parseExistingHours(raw: string | null): void {
    if (!raw) return;
    const foundDays = this.weekdayOptions.filter((d) => raw.includes(d));
    const days = new Set<string>(foundDays);
    if (raw.includes('Seg. a Sex.')) {
      ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'].forEach((d) => days.add(d));
    }
    if (raw.includes('Seg. a Sáb.')) {
      ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].forEach((d) => days.add(d));
    }
    if (days.size > 0) {
      this.selectedDays.set(this.weekdayOptions.filter((d) => days.has(d)));
    }
    const times = raw.match(/\d{2}:\d{2}/g);
    if (times && times.length >= 2) {
      if (this.timeOptions.includes(times[0])) this.openTime = times[0];
      if (this.timeOptions.includes(times[1])) this.closeTime = times[1];
    }
    if (times && times.length >= 4) {
      if (this.timeOptions.includes(times[2])) this.weekendOpenTime = times[2];
      if (this.timeOptions.includes(times[3])) this.weekendCloseTime = times[3];
    }
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneBR(input.value);
    input.value = formatted;
    this.form.controls.phone.setValue(formatted, { emitEvent: false });
  }

  onUfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const cleaned = input.value.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2);
    input.value = cleaned;
    this.form.controls.state.setValue(cleaned, { emitEvent: false });
  }

  onUploadFile(event: Event, target: 'logoUrl' | 'bannerUrl' | 'aboutPhotoUrl'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const flag =
      target === 'logoUrl'
        ? this.uploadingLogo
        : target === 'bannerUrl'
          ? this.uploadingBanner
          : this.uploadingAboutPhoto;
    flag.set(true);
    this.uploadService.uploadImage(file).subscribe({
      next: (res) => {
        flag.set(false);
        this.form.controls[target].setValue(res.url);
        this.ui.success('Imagem enviada com sucesso!');
      },
      error: () => {
        flag.set(false);
        this.ui.error('Não foi possível enviar a imagem.');
      },
    });
  }

  save(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    this.auth
      .updateProfile({
        name: raw.name!,
        phone: raw.phone || null,
        creci: raw.creci || null,
        slug: raw.slug || null,
        logoUrl: raw.logoUrl || null,
        bannerUrl: raw.bannerUrl || null,
        primaryColor: raw.primaryColor || '#CFA041',
        bio: raw.bio || null,
        instagram: raw.instagram || null,
        city: raw.city || null,
        state: raw.state ? raw.state.toUpperCase() : null,
        businessHours: raw.businessHours || null,
        aboutPhotoUrl: raw.aboutPhotoUrl || null,
        startedYear: raw.startedYear,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.ui.success('Perfil e portal atualizados com sucesso!');
        },
        error: (err: HttpErrorResponse) => {
          this.saving.set(false);
          const problem = err.error as ProblemDetail | undefined;
          this.ui.error(problem?.detail || 'Não foi possível salvar o perfil.');
        },
      });
  }
}
