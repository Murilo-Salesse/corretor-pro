import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProblemDetail } from '../../core/models/auth.models';
import { AuthService } from '../../core/services/auth.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { UploadService } from '../../core/services/upload.service';
import { formatPhoneBR } from '../../core/utils/phone-mask.util';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-5xl mx-auto space-y-6 animate-fade-up">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Meu Perfil &amp; Portal</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">Personalize como seu portal público aparece para os clientes</span>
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

      <form [formGroup]="form" (ngSubmit)="save()" class="bg-white border border-slate-200 rounded-sm shadow-xs p-6 sm:p-8 space-y-8">
        <!-- Dados do corretor -->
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
            <div class="md:col-span-2 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Horário de Funcionamento</label>
              <input formControlName="businessHours" placeholder="Ex: Seg. a Sex.: 08:30 às 17:30 • Sáb.: 09:00 às 11:00" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>
            <div class="md:col-span-2 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Bio / Apresentação no Portal</label>
              <textarea formControlName="bio" rows="3" placeholder="Conte um pouco sobre seu trabalho e região de atuação..." class="w-full p-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"></textarea>
            </div>
          </div>
        </section>

        <!-- White-label Branding (PRO / ENTERPRISE only) -->
        <section class="space-y-4">
          <div class="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">
              Identidade Visual do Portal Público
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
                  Seu portal público funciona com o visual padrão da Kaza. Para personalizar <strong>logo, banner, cor de destaque e link amigável</strong>, mude para o plano <strong>Profissional</strong>.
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

            <!-- Logo Upload -->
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

            <!-- Banner Upload -->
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

        <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <a routerLink="/change-password" class="px-4 py-2.5 rounded-sm border border-slate-300 text-slate-700 text-xs font-semibold uppercase tracking-wider hover:bg-slate-50">
            Alterar senha
          </a>
          <button
            type="submit"
            [disabled]="saving() || form.invalid"
            class="px-6 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            {{ saving() ? 'Salvando...' : 'Salvar Perfil' }}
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

  readonly saving = signal(false);
  readonly uploadingLogo = signal(false);
  readonly uploadingBanner = signal(false);

  isEssential(): boolean {
    return this.auth.broker()?.plan === 'ESSENTIAL';
  }

  readonly form = this.fb.nonNullable.group({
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
  });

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
      });
    });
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

  onUploadFile(event: Event, target: 'logoUrl' | 'bannerUrl'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const flag = target === 'logoUrl' ? this.uploadingLogo : this.uploadingBanner;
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
        name: raw.name,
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
