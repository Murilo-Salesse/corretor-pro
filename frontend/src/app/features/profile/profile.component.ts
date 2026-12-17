import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Lock, LucideAngularModule, MessageCircle, Plus, Search, Sparkles, Star, Trash2, Upload } from 'lucide-angular';
import { BrokerAttendant, ProblemDetail } from '../../core/models/auth.models';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import {
  CustomDomainService,
  DomainAvailabilityResponse,
  DomainVerifyResponse,
} from '../../core/services/custom-domain.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { UploadService } from '../../core/services/upload.service';
import { formatPhoneBR } from '../../core/utils/phone-mask.util';
import { AppSelectComponent, SelectOption } from '../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, RouterLink, LucideAngularModule, AppSelectComponent],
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
          @if (!auth.isAdmin()) {
            <div class="flex flex-wrap items-center gap-2">
              @if (!broker.agencyId) {
                <a
                  routerLink="/subscription"
                  class="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Minha Assinatura
                </a>
              }
              <a
                [routerLink]="['/corretor', broker.slug || broker.id]"
                target="_blank"
                class="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Ver meu portal ↗
              </a>
            </div>
          }
        }
      </div>

      <!-- Profile Tabs -->
      <div class="flex flex-wrap gap-2 border-b border-slate-200">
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
          (click)="activeTab.set('social')"
          class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
          [class]="activeTab() === 'social'
            ? 'border-[#CFA041] text-[#1B2430] bg-white'
            : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
        >
          Redes Sociais
        </button>
        @if (!auth.broker()?.agencyId && !auth.isAdmin()) {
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
          <button
            type="button"
            (click)="activeTab.set('attendants')"
            class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
            [class]="activeTab() === 'attendants'
              ? 'border-[#CFA041] text-[#1B2430] bg-white'
              : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
          >
            Atendimento WhatsApp
          </button>
          <button
            type="button"
            (click)="activeTab.set('seo')"
            class="px-5 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors cursor-pointer"
            [class]="activeTab() === 'seo'
              ? 'border-[#CFA041] text-[#1B2430] bg-white'
              : 'border-transparent text-slate-500 hover:text-[#1B2430]'"
          >
            SEO &amp; Marketing
          </button>
        }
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
                <label class="text-xs font-semibold uppercase text-slate-600">Cidade de Atuação</label>
                <input formControlName="city" placeholder="Ex: Birigui" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1 md:col-span-2">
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
                <div class="grid grid-cols-4 sm:grid-cols-7 gap-2 w-full">
                  @for (day of weekdayOptions; track day) {
                    <button
                      type="button"
                      (click)="toggleWeekday(day)"
                      class="w-full py-2.5 rounded-sm text-xs font-semibold border transition-colors cursor-pointer text-center"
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
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-slate-600">Seg a Sex — Abre às</label>
                    <app-select [(ngModel)]="openTime" [ngModelOptions]="{ standalone: true }" [options]="timeSelectOptions" (ngModelChange)="syncBusinessHours()" />
                  </div>
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-slate-600">Seg a Sex — Fecha às</label>
                    <app-select [(ngModel)]="closeTime" [ngModelOptions]="{ standalone: true }" [options]="timeSelectOptions" (ngModelChange)="syncBusinessHours()" />
                  </div>
                </div>
              }

              @if (hasWeekendSelected()) {
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full pt-2 border-t border-slate-100">
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-[#CFA041]">Fim de semana — Abre às</label>
                    <app-select [(ngModel)]="weekendOpenTime" [ngModelOptions]="{ standalone: true }" [options]="timeSelectOptions" (ngModelChange)="syncBusinessHours()" />
                  </div>
                  <div class="space-y-1">
                    <label class="text-xs font-semibold uppercase text-[#CFA041]">Fim de semana — Fecha às</label>
                    <app-select [(ngModel)]="weekendCloseTime" [ngModelOptions]="{ standalone: true }" [options]="timeSelectOptions" (ngModelChange)="syncBusinessHours()" />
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
        } @else if (activeTab() === 'social') {
          <!-- TAB 2: Redes Sociais -->
          <section class="space-y-4">
            <div>
              <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430] border-b border-slate-100 pb-2">
                Redes Sociais &amp; Links
              </h2>
              <p class="text-xs text-slate-500 mt-2">
                Os links preenchidos abaixo aparecem automaticamente no rodapé, na aba Contato do seu portal público e nas páginas dos seus imóveis.
              </p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Instagram</label>
                <input formControlName="instagram" placeholder="@seuinstagram ou https://instagram.com/..." class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Facebook</label>
                <input formControlName="facebook" placeholder="https://facebook.com/suapagina" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">YouTube</label>
                <input formControlName="youtube" placeholder="https://youtube.com/@seucanal" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">LinkedIn</label>
                <input formControlName="linkedin" placeholder="https://linkedin.com/in/seuperfil" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">TikTok</label>
                <input formControlName="tiktok" placeholder="@seutiktok ou https://tiktok.com/@..." class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Site / Outro Link</label>
                <input formControlName="website" placeholder="https://seusite.com.br" class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
              </div>
            </div>
          </section>
        } @else if (activeTab() === 'portal') {
          <!-- TAB 3: Portal Público (Sobre + White-label) -->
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
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold uppercase tracking-wider">
                  <lucide-icon [img]="LockIcon" [size]="12"></lucide-icon>
                  <span>Plano Profissional</span>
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

          <!-- Custom Domain (Configure minha URL) - PRO / ENTERPRISE only -->
          <section class="space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">
                  Domínio Próprio (Configure minha URL)
                </h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  Use o seu próprio endereço (ex: <strong>www.seunome.com.br</strong>) no lugar do link padrão.
                </p>
              </div>
              @if (isEssential()) {
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold uppercase tracking-wider">
                  <lucide-icon [img]="LockIcon" [size]="12"></lucide-icon>
                  <span>Plano Profissional</span>
                </span>
              } @else if (auth.broker()?.customDomain) {
                @if (auth.broker()?.customDomainVerified) {
                  <span class="px-2.5 py-1 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold uppercase tracking-wider">
                    ● Conectado e ativo
                  </span>
                } @else {
                  <span class="px-2.5 py-1 rounded-sm bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold uppercase tracking-wider">
                    ○ Aguardando apontamento DNS
                  </span>
                }
              }
            </div>

            @if (isEssential()) {
              <div class="rounded-sm bg-[#F6F7F9] border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="text-sm text-slate-600 space-y-1">
                  <p class="font-semibold text-[#1B2430]">Tenha o seu próprio endereço .com.br</p>
                  <p class="text-xs leading-relaxed">
                    No plano <strong>Profissional</strong>, você pode conectar um endereço próprio (como <strong>www.seunome.com.br</strong>) para passar ainda mais credibilidade aos seus clientes.
                  </p>
                </div>
                <button
                  type="button"
                  (click)="ui.openUpgradeModal('o domínio próprio no seu portal')"
                  class="shrink-0 px-4 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Melhorar plano →
                </button>
              </div>
            } @else {
              <!-- Domain input + Registro.br RDAP check -->
              <div class="space-y-3">
                <label class="text-xs font-semibold uppercase text-slate-600 block">
                  Qual endereço você quer usar no seu portal?
                </label>
                <div class="flex flex-col sm:flex-row gap-2.5">
                  <input
                    formControlName="customDomain"
                    placeholder="Ex: www.geancorretor.com.br"
                    class="flex-1 h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                  />
                  <button
                    type="button"
                    (click)="checkDomainAvailability()"
                    [disabled]="checkingDomain() || !form.controls.customDomain.value?.trim()"
                    class="h-11 px-4 rounded-sm bg-[#1B2430] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                  >
                    {{ checkingDomain() ? 'Consultando...' : 'Verificar no Registro.br' }}
                  </button>
                </div>
                <p class="text-[11px] text-slate-500">
                  Digite com ou sem <strong>www</strong> (não precisa colocar <code>https://</code>). Depois clique em <strong>Salvar Alterações</strong> no final da página.
                </p>

                <!-- Availability result feedback -->
                @if (domainCheck(); as check) {
                  <div
                    class="rounded-sm border p-4 text-xs space-y-2"
                    [class]="check.status === 'AVAILABLE'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : check.status === 'REGISTERED' || check.status === 'EXTERNAL'
                        ? 'bg-blue-50 border-blue-200 text-blue-900'
                        : check.status === 'IN_USE_PLATFORM' || check.status === 'INVALID'
                          ? 'bg-red-50 border-red-200 text-red-900'
                          : 'bg-slate-50 border-slate-200 text-slate-800'"
                  >
                    <p class="font-semibold">{{ check.message }}</p>
                    @if (check.status === 'AVAILABLE' && check.registroBrUrl) {
                      <div class="pt-1 flex flex-wrap items-center gap-3">
                        <a
                          [href]="check.registroBrUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold uppercase tracking-wider"
                        >
                          Registrar este domínio no Registro.br ↗
                        </a>
                        <span class="text-[11px] opacity-80">
                          Custa cerca de R$ 40/ano direto no órgão oficial brasileiro.
                        </span>
                      </div>
                    }
                  </div>
                }

                <!-- DNS Verification bar (when broker already has a saved custom domain) -->
                @if (auth.broker()?.customDomain) {
                  <div class="rounded-sm bg-[#F6F7F9] border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div class="space-y-0.5">
                      <p class="text-xs font-semibold text-[#1B2430]">
                        Domínio salvo: <span class="font-mono text-[#CFA041]">{{ auth.broker()?.customDomain }}</span>
                      </p>
                      <p class="text-[11px] text-slate-500">
                        Já configurou o apontamento no Registro.br? Clique ao lado para testar agora.
                      </p>
                    </div>
                    <button
                      type="button"
                      (click)="verifyDomainDns()"
                      [disabled]="verifyingDns()"
                      class="h-10 px-4 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white disabled:opacity-50 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                    >
                      {{ verifyingDns() ? 'Verificando...' : 'Verificar conexão DNS' }}
                    </button>
                  </div>

                  @if (dnsVerify(); as verify) {
                    <div
                      class="rounded-sm border p-3.5 text-xs"
                      [class]="verify.verified
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'"
                    >
                      <p class="font-semibold">{{ verify.message }}</p>
                    </div>
                  }
                }
              </div>

              <!-- Super simple 3-step tutorial -->
              <div class="rounded-sm border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-xs font-bold uppercase tracking-wider text-[#1B2430]">
                    Passo a passo simples (leva menos de 5 minutos)
                  </h3>
                  <span class="text-[11px] text-slate-500">Sem precisar saber programar</span>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <!-- Step 1 -->
                  <div class="bg-white border border-slate-200 rounded-sm p-4 space-y-2">
                    <div class="flex items-center gap-2">
                      <span class="w-6 h-6 rounded-full bg-[#1B2430] text-[#CFA041] text-xs font-bold flex items-center justify-center shrink-0">1</span>
                      <p class="text-xs font-bold text-[#1B2430]">Tenha seu endereço</p>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed">
                      Digite o endereço que deseja acima e clique em <strong>Verificar no Registro.br</strong>. Se ainda não comprou, clique no botão verde para registrar em seu nome (~R$ 40/ano).
                    </p>
                  </div>

                  <!-- Step 2 -->
                  <div class="bg-white border border-slate-200 rounded-sm p-4 space-y-2">
                    <div class="flex items-center gap-2">
                      <span class="w-6 h-6 rounded-full bg-[#1B2430] text-[#CFA041] text-xs font-bold flex items-center justify-center shrink-0">2</span>
                      <p class="text-xs font-bold text-[#1B2430]">Aponte para a Kaza</p>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed">
                      No painel do Registro.br, abra seu domínio → clique em <strong>Configurar Zona DNS</strong> → <strong>Nova Entrada</strong> e preencha exatamente com os dados abaixo:
                    </p>
                  </div>

                  <!-- Step 3 -->
                  <div class="bg-white border border-slate-200 rounded-sm p-4 space-y-2">
                    <div class="flex items-center gap-2">
                      <span class="w-6 h-6 rounded-full bg-[#1B2430] text-[#CFA041] text-xs font-bold flex items-center justify-center shrink-0">3</span>
                      <p class="text-xs font-bold text-[#1B2430]">Salve e verifique</p>
                    </div>
                    <p class="text-xs text-slate-600 leading-relaxed">
                      Clique em <strong>Salvar Alterações</strong> aqui no final da página. Depois aguarde cerca de 15 a 30 minutos e clique em <strong>Verificar conexão DNS</strong>. Pronto!
                    </p>
                  </div>
                </div>

                <!-- Copyable DNS record box -->
                <div class="bg-white border border-slate-200 rounded-sm p-4 space-y-2.5">
                  <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Dados para copiar e colar no Registro.br (ou GoDaddy / Hostinger):
                  </p>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div class="p-2.5 rounded-sm bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                      <div>
                        <span class="block text-[10px] uppercase text-slate-400 font-semibold">Tipo</span>
                        <span class="font-mono font-bold text-[#1B2430]">CNAME</span>
                      </div>
                      <button type="button" (click)="copyText('CNAME')" class="px-2 py-1 text-[10px] font-semibold uppercase rounded-sm border border-slate-300 hover:bg-slate-200 cursor-pointer">
                        Copiar
                      </button>
                    </div>

                    <div class="p-2.5 rounded-sm bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                      <div>
                        <span class="block text-[10px] uppercase text-slate-400 font-semibold">Nome / Host</span>
                        <span class="font-mono font-bold text-[#1B2430]">www</span>
                      </div>
                      <button type="button" (click)="copyText('www')" class="px-2 py-1 text-[10px] font-semibold uppercase rounded-sm border border-slate-300 hover:bg-slate-200 cursor-pointer">
                        Copiar
                      </button>
                    </div>

                    <div class="p-2.5 rounded-sm bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <span class="block text-[10px] uppercase text-slate-400 font-semibold">Destino / Aponta para</span>
                        <span class="font-mono font-bold text-[#1B2430] truncate block">{{ cnameTarget() }}</span>
                      </div>
                      <button type="button" (click)="copyText(cnameTarget())" class="px-2 py-1 text-[10px] font-semibold uppercase rounded-sm border border-slate-300 hover:bg-slate-200 cursor-pointer shrink-0">
                        Copiar
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Interactive FAQs -->
              <div class="space-y-2.5">
                <h3 class="text-xs font-bold uppercase tracking-wider text-[#1B2430]">
                  Dúvidas Frequentes (FAQ)
                </h3>
                <div class="divide-y divide-slate-200 border border-slate-200 rounded-sm bg-white">
                  @for (faq of domainFaqs; track faq.question; let idx = $index) {
                    <div>
                      <button
                        type="button"
                        (click)="toggleFaq(idx)"
                        class="w-full px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <span class="text-xs font-semibold text-[#1B2430]">{{ faq.question }}</span>
                        <span class="text-slate-400 text-sm font-bold shrink-0">
                          {{ openFaqIndex() === idx ? '−' : '+' }}
                        </span>
                      </button>
                      @if (openFaqIndex() === idx) {
                        <div class="px-4 pb-3.5 text-xs text-slate-600 leading-relaxed">
                          {{ faq.answer }}
                        </div>
                      }
                    </div>
                  }
                </div>
              </div>
            }
          </section>
        }

        @if (activeTab() === 'attendants') {
          <!-- TAB 4: Atendimento WhatsApp (Widget do Portal) -->
          <section class="space-y-6">
            <div>
              <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430] border-b border-slate-100 pb-2">
                Widget Flutuante de WhatsApp no Portal
              </h2>
              <p class="text-xs text-slate-500 mt-2">
                Cadastre os setores/atendentes que aparecerão no botão flutuante de WhatsApp do seu portal. Quando o visitante iniciar o atendimento, um <strong>Lead é criado automaticamente no seu CRM</strong> antes de abrir o WhatsApp.
              </p>
            </div>

            <!-- Add Attendant Form -->
            <div class="p-5 rounded-sm bg-slate-50 border border-slate-200 space-y-4">
              <h3 class="text-xs font-bold uppercase tracking-wider text-[#1B2430]">Adicionar Atendente</h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Setor *</label>
                  <input
                    type="text"
                    [(ngModel)]="newAttendantSector"
                    [ngModelOptions]="{ standalone: true }"
                    placeholder="Ex: Vendas, Locação, Financeiro"
                    class="w-full h-10 px-3 rounded-sm border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#CFA041]"
                  />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Nome do Atendente *</label>
                  <input
                    type="text"
                    [(ngModel)]="newAttendantName"
                    [ngModelOptions]="{ standalone: true }"
                    placeholder="Ex: João Silva"
                    class="w-full h-10 px-3 rounded-sm border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#CFA041]"
                  />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">WhatsApp *</label>
                  <input
                    type="text"
                    [(ngModel)]="newAttendantWhatsapp"
                    [ngModelOptions]="{ standalone: true }"
                    placeholder="(18) 99999-9999"
                    class="w-full h-10 px-3 rounded-sm border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#CFA041]"
                  />
                </div>
              </div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label class="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    [(ngModel)]="newAttendantPrimary"
                    [ngModelOptions]="{ standalone: true }"
                    class="accent-[#CFA041]"
                  />
                  Definir como atendente principal (aparece primeiro no widget)
                </label>
                <button
                  type="button"
                  (click)="addAttendant()"
                  class="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#1B2430] hover:bg-[#2c3a4d] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  <lucide-icon [img]="PlusIcon" class="w-3.5 h-3.5" />
                  Adicionar Atendente
                </button>
              </div>
            </div>

            <!-- Attendants List -->
            <div class="space-y-2.5">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">
                Atendentes Cadastrados ({{ attendants().length }})
              </h3>
              @if (attendants().length === 0) {
                <div class="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-300 rounded-sm">
                  Nenhum atendente extra cadastrado. O widget usará automaticamente o seu nome e WhatsApp do Perfil.
                </div>
              } @else {
                <div class="divide-y divide-slate-200 border border-slate-200 rounded-sm">
                  @for (att of attendants(); track att.id) {
                    <div class="p-3.5 flex items-center justify-between gap-3 bg-white">
                      <div class="flex items-center gap-3 min-w-0">
                        <div class="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                          <lucide-icon [img]="MessageCircleIcon" class="w-4 h-4" />
                        </div>
                        <div class="min-w-0">
                          <div class="flex items-center gap-2">
                            <span class="text-sm font-semibold text-[#1B2430] truncate">{{ att.name }}</span>
                            @if (att.primary) {
                              <span class="px-2 py-0.5 rounded-sm bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase">
                                Principal
                              </span>
                            }
                          </div>
                          <div class="text-xs text-slate-500">{{ att.sector }} · {{ att.whatsapp }}</div>
                        </div>
                      </div>
                      <div class="flex items-center gap-2 shrink-0">
                        @if (!att.primary) {
                          <button
                            type="button"
                            (click)="setPrimaryAttendant(att.id)"
                            title="Tornar principal"
                            class="p-1.5 rounded-sm border border-slate-200 text-slate-400 hover:text-[#CFA041] hover:border-[#CFA041] cursor-pointer"
                          >
                            <lucide-icon [img]="StarIcon" class="w-3.5 h-3.5" />
                          </button>
                        }
                        <button
                          type="button"
                          (click)="removeAttendant(att.id)"
                          title="Remover"
                          class="p-1.5 rounded-sm border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 cursor-pointer"
                        >
                          <lucide-icon [img]="Trash2Icon" class="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>

            <div class="p-4 rounded-sm bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <div class="font-semibold">Como funciona no seu portal:</div>
              <p>• Botão flutuante de WhatsApp no canto inferior direito do site.</p>
              <p>• Visitante preenche Nome, Telefone e escolhe o setor → o Lead entra automaticamente no seu CRM.</p>
              <p>• Mensagem já abre pronta no WhatsApp do atendente escolhido. Clique em <strong>Salvar Alterações</strong> abaixo para publicar.</p>
            </div>
          </section>
        }

        @if (activeTab() === 'seo') {
          <!-- TAB 5: SEO & Marketing -->
          <section class="space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">
                  Configurações de SEO, Open Graph e Tags
                </h2>
                <p class="text-xs text-slate-500 mt-1">
                  Otimize como seu site aparece no Google e ao compartilhar o link no WhatsApp ou Facebook.
                </p>
              </div>
              <button
                type="button"
                (click)="generateSmartSeo()"
                class="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#1B2430] hover:bg-[#2c3a4d] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer shrink-0"
              >
                <lucide-icon [img]="SparklesIcon" class="w-3.5 h-3.5 text-[#CFA041]" />
                Gerar SEO automático
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Cidade Principal (do Perfil)</label>
                <input
                  type="text"
                  [value]="(form.controls.city.value || 'Não informada') + (form.controls.state.value ? ' / ' + form.controls.state.value : '')"
                  disabled
                  class="w-full h-11 px-3 rounded-sm border border-slate-200 bg-slate-50 text-sm text-slate-600"
                />
              </div>
              <div class="space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Cidades Secundárias (separadas por vírgula)</label>
                <input
                  formControlName="seoSecondaryCities"
                  placeholder="Ex: Araçatuba, Penápolis, Guararapes"
                  class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
                />
              </div>
            </div>

            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <label class="text-xs font-semibold uppercase text-slate-600">Título do Site (SEO)</label>
                <span class="text-[11px] text-slate-400">{{ (form.controls.seoTitle.value || '').length }}/60 caracteres</span>
              </div>
              <input
                formControlName="seoTitle"
                maxlength="120"
                placeholder="Ex: Imobiliária em Birigui SP | Compra, Venda e Aluguel"
                class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
              />
            </div>

            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <label class="text-xs font-semibold uppercase text-slate-600">Descrição para Buscadores</label>
                <span class="text-[11px] text-slate-400">{{ (form.controls.seoDescription.value || '').length }}/160 caracteres</span>
              </div>
              <textarea
                formControlName="seoDescription"
                rows="2"
                maxlength="250"
                placeholder="Encontre casas, apartamentos e terrenos com atendimento especializado..."
                class="w-full p-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
              ></textarea>
            </div>

            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Palavras-chave (separadas por vírgula)</label>
              <textarea
                formControlName="seoKeywords"
                rows="2"
                placeholder="imóveis em Birigui, casas à venda, apartamentos, terrenos, aluguel..."
                class="w-full p-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
              ></textarea>
            </div>

            <!-- Open Graph Image + WhatsApp Preview -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              <div class="space-y-2">
                <label class="text-xs font-semibold uppercase text-slate-600">Imagem de Compartilhamento (Open Graph)</label>
                <p class="text-[11px] text-slate-500">Aparece quando seu link é enviado no WhatsApp ou Facebook (1200×630px).</p>
                <div class="flex items-center gap-2">
                  <label class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-slate-300 bg-white hover:border-[#CFA041] text-xs font-semibold text-slate-700 cursor-pointer">
                    <lucide-icon [img]="UploadIcon" class="w-3.5 h-3.5" />
                    {{ uploadingOg() ? 'Enviando...' : 'Fazer upload' }}
                    <input type="file" accept="image/*" (change)="onUploadFile($event, 'ogImageUrl')" class="hidden" />
                  </label>
                  @if (form.controls.ogImageUrl.value) {
                    <button
                      type="button"
                      (click)="form.controls.ogImageUrl.setValue('')"
                      class="px-3 py-2 rounded-sm text-xs text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      Remover
                    </button>
                  }
                </div>
              </div>

              <!-- Live Preview Card -->
              <div class="border border-slate-200 rounded-sm overflow-hidden bg-slate-50">
                <div class="px-3 py-1.5 bg-slate-100 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Prévia ao compartilhar no WhatsApp
                </div>
                @if (form.controls.ogImageUrl.value || form.controls.bannerUrl.value) {
                  <img
                    [src]="form.controls.ogImageUrl.value || form.controls.bannerUrl.value"
                    alt="Prévia OG"
                    class="w-full h-32 object-cover"
                  />
                }
                <div class="p-3 space-y-1">
                  <div class="text-[10px] text-slate-400 uppercase">
                    {{ form.controls.customDomain.value || 'kaza.com.br/corretor/' + (form.controls.slug.value || 'seu-portal') }}
                  </div>
                  <div class="text-xs font-bold text-[#1B2430] line-clamp-1">
                    {{ form.controls.seoTitle.value || (form.controls.name.value + ' | Portal de Imóveis') }}
                  </div>
                  <div class="text-[11px] text-slate-500 line-clamp-2">
                    {{ form.controls.seoDescription.value || form.controls.bio.value || 'Confira nossa carteira completa de imóveis disponíveis.' }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Analytics & Pixel -->
            <div class="pt-4 border-t border-slate-100 space-y-3">
              <h3 class="text-xs font-bold uppercase tracking-wider text-[#1B2430]">Rastreamento &amp; Anúncios (opcional)</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Google Analytics 4 (Measurement ID)</label>
                  <input
                    formControlName="googleAnalyticsId"
                    placeholder="Ex: G-XXXXXXXXXX"
                    class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#CFA041]"
                  />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-semibold uppercase text-slate-600">Meta Pixel ID (Facebook / Instagram Ads)</label>
                  <input
                    formControlName="metaPixelId"
                    placeholder="Ex: 123456789012345"
                    class="w-full h-11 px-3 rounded-sm border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#CFA041]"
                  />
                </div>
              </div>
            </div>

            <!-- Feed XML para Portais (Grupo ZAP, VivaReal, OLX, Imovelweb) -->
            @if (auth.broker(); as broker) {
              <div class="pt-4 border-t border-slate-100 space-y-3">
                <div>
                  <h3 class="text-xs font-bold uppercase tracking-wider text-[#1B2430]">
                    Integração com Portais Imobiliários (Feed XML VRSync)
                  </h3>
                  <p class="text-xs text-slate-500 mt-1">
                    Copie a URL abaixo e cole no painel do <strong>Canal Pro (Grupo ZAP / VivaReal / OLX)</strong>, <strong>Imovelweb</strong> ou <strong>Chaves na Mão</strong> para publicar seus imóveis disponíveis automaticamente.
                  </p>
                </div>
                <div class="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    readonly
                    [value]="portalFeedUrl(broker.slug || broker.id)"
                    class="flex-1 h-10 px-3 rounded-sm border border-slate-300 bg-slate-50 text-xs font-mono text-slate-700"
                  />
                  <button
                    type="button"
                    (click)="copyText(portalFeedUrl(broker.slug || broker.id))"
                    class="h-10 px-4 rounded-sm bg-[#1B2430] hover:bg-[#2c3a4d] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer shrink-0"
                  >
                    Copiar URL XML
                  </button>
                  <a
                    [href]="portalFeedUrl(broker.slug || broker.id)"
                    target="_blank"
                    rel="noopener"
                    class="h-10 px-4 rounded-sm border border-slate-300 bg-white hover:border-[#CFA041] text-slate-700 text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center shrink-0"
                  >
                    Abrir XML ↗
                  </a>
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
  private readonly customDomainService = inject(CustomDomainService);
  readonly ui = inject(UiFeedbackService);
  readonly auth = inject(AuthService);

  readonly LockIcon = Lock;
  readonly MessageCircleIcon = MessageCircle;
  readonly PlusIcon = Plus;
  readonly StarIcon = Star;
  readonly Trash2Icon = Trash2;
  readonly SparklesIcon = Sparkles;
  readonly UploadIcon = Upload;
  readonly SearchIcon = Search;

  readonly activeTab = signal<'personal' | 'social' | 'portal' | 'attendants' | 'seo'>('personal');
  readonly saving = signal(false);
  readonly uploadingLogo = signal(false);
  readonly uploadingBanner = signal(false);
  readonly uploadingAboutPhoto = signal(false);
  readonly uploadingOg = signal(false);
  readonly attendants = signal<BrokerAttendant[]>([]);

  newAttendantSector = '';
  newAttendantName = '';
  newAttendantWhatsapp = '';
  newAttendantPrimary = false;
  readonly checkingDomain = signal(false);
  readonly verifyingDns = signal(false);
  readonly domainCheck = signal<DomainAvailabilityResponse | null>(null);
  readonly dnsVerify = signal<DomainVerifyResponse | null>(null);
  readonly cnameTarget = signal('cname.kaza.com.br');
  readonly openFaqIndex = signal<number | null>(0);

  readonly domainFaqs = [
    {
      question: 'Ainda não tenho um endereço próprio. Onde eu compro?',
      answer:
        'O lugar oficial e mais barato para endereços .com.br é o site Registro.br (do governo/NIC.br). Basta digitar o nome desejado acima, clicar em "Verificar no Registro.br" e, se estiver livre, clicar no botão verde para registrar diretamente no seu CPF ou CNPJ.',
    },
    {
      question: 'Quanto custa ter um endereço .com.br?',
      answer:
        'No Registro.br custa cerca de R$ 40 por ano (menos de R$ 3,50 por mês). Esse valor é pago diretamente ao Registro.br e o endereço fica 100% no seu nome para sempre enquanto renovar.',
    },
    {
      question: 'O que é DNS e CNAME? Preciso saber programar?',
      answer:
        'Não precisa saber nada de programação! Pense no DNS como a "agenda de telefone" da internet: o registro CNAME apenas avisa ao Registro.br que, quando um cliente digitar o seu endereço, ele deve abrir o seu portal aqui na Kaza. É só copiar e colar os 3 campos acima.',
    },
    {
      question: 'Quanto tempo demora para o meu endereço novo funcionar?',
      answer:
        'Depois de salvar no Registro.br, normalmente funciona entre 15 minutos e 2 horas. Em casos raros, a internet pode levar até 24 horas para atualizar em todo o Brasil.',
    },
    {
      question: 'Meu site vai ter o cadeado de segurança (HTTPS)?',
      answer:
        'Sim! Assim que o apontamento DNS estiver confirmado, o certificado de segurança (cadeado verde/HTTPS) é ativado automaticamente sem nenhum custo extra.',
    },
    {
      question: 'E se eu travar ou precisar de ajuda para configurar?',
      answer:
        'Fique tranquilo! Se preferir, basta comprar o domínio e chamar nosso suporte no WhatsApp — nossa equipe te orienta passo a passo ou configura junto com você em poucos minutos.',
    },
  ];

  readonly weekdayOptions = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  readonly timeOptions = [
    '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '17:30', '18:00', '18:30', '19:00', '20:00', '21:00', '22:00',
  ];
  readonly timeSelectOptions: SelectOption[] = this.timeOptions.map((t) => ({ value: t, label: t }));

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
    facebook: [''],
    youtube: [''],
    linkedin: [''],
    tiktok: [''],
    website: [''],
    city: [''],
    state: [''],
    businessHours: [''],
    aboutPhotoUrl: [''],
    startedYear: [null as number | null],
    customDomain: [''],
    seoTitle: [''],
    seoDescription: [''],
    seoKeywords: [''],
    seoSecondaryCities: [''],
    ogImageUrl: [''],
    googleAnalyticsId: [''],
    metaPixelId: [''],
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
        facebook: b.facebook ?? '',
        youtube: b.youtube ?? '',
        linkedin: b.linkedin ?? '',
        tiktok: b.tiktok ?? '',
        website: b.website ?? '',
        city: b.city ?? '',
        state: b.state ?? '',
        businessHours: b.businessHours ?? '',
        aboutPhotoUrl: b.aboutPhotoUrl ?? '',
        startedYear: b.startedYear,
        customDomain: b.customDomain ?? '',
        seoTitle: b.seoTitle ?? '',
        seoDescription: b.seoDescription ?? '',
        seoKeywords: b.seoKeywords ?? '',
        seoSecondaryCities: b.seoSecondaryCities ?? '',
        ogImageUrl: b.ogImageUrl ?? '',
        googleAnalyticsId: b.googleAnalyticsId ?? '',
        metaPixelId: b.metaPixelId ?? '',
      });
      this.parseExistingHours(b.businessHours);
      this.attendants.set(this.parseAttendants(b.attendantsJson));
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

  onUploadFile(event: Event, target: 'logoUrl' | 'bannerUrl' | 'aboutPhotoUrl' | 'ogImageUrl'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const flag =
      target === 'logoUrl'
        ? this.uploadingLogo
        : target === 'bannerUrl'
          ? this.uploadingBanner
          : target === 'aboutPhotoUrl'
            ? this.uploadingAboutPhoto
            : this.uploadingOg;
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

  toggleFaq(index: number): void {
    this.openFaqIndex.set(this.openFaqIndex() === index ? null : index);
  }

  checkDomainAvailability(): void {
    const raw = this.form.controls.customDomain.value?.trim();
    if (!raw || this.checkingDomain()) return;
    this.checkingDomain.set(true);
    this.domainCheck.set(null);
    this.customDomainService.checkAvailability(raw).subscribe({
      next: (res) => {
        this.checkingDomain.set(false);
        this.domainCheck.set(res);
        if (res.cnameTarget) {
          this.cnameTarget.set(res.cnameTarget);
        }
        if (res.normalizedDomain && res.status !== 'INVALID') {
          this.form.controls.customDomain.setValue(res.normalizedDomain);
        }
      },
      error: () => {
        this.checkingDomain.set(false);
        this.ui.error('Não foi possível consultar o domínio agora. Tente novamente.');
      },
    });
  }

  verifyDomainDns(): void {
    if (this.verifyingDns()) return;
    this.verifyingDns.set(true);
    this.dnsVerify.set(null);
    this.customDomainService.verifyDns().subscribe({
      next: (res) => {
        this.verifyingDns.set(false);
        this.dnsVerify.set(res);
        if (res.cnameTarget) {
          this.cnameTarget.set(res.cnameTarget);
        }
        if (res.verified) {
          this.ui.success('Domínio verificado e conectado com sucesso!');
          this.auth.refreshMe().subscribe();
        } else {
          this.ui.error('Apontamento DNS ainda não detectado. Veja os detalhes na tela.');
        }
      },
      error: (err: HttpErrorResponse) => {
        this.verifyingDns.set(false);
        const problem = err.error as ProblemDetail | undefined;
        this.ui.error(problem?.detail || 'Não foi possível verificar o DNS agora.');
      },
    });
  }

  portalFeedUrl(brokerKey: string): string {
    return `${environment.apiUrl}/public/brokers/${brokerKey}/feed.xml`;
  }

  copyText(value: string): void {
    navigator.clipboard?.writeText(value).then(
      () => this.ui.success(`"${value}" copiado!`),
      () => this.ui.error('Não foi possível copiar automaticamente.'),
    );
  }

  addAttendant(): void {
    const sector = this.newAttendantSector.trim();
    const name = this.newAttendantName.trim();
    const whatsapp = this.newAttendantWhatsapp.trim();
    if (!sector || !name || !whatsapp) {
      this.ui.error('Preencha Setor, Nome e WhatsApp do atendente.');
      return;
    }
    const id = `att_${Date.now()}`;
    const isPrimary = this.newAttendantPrimary || this.attendants().length === 0;
    this.attendants.update((list) => [
      ...list.map((a) => (isPrimary ? { ...a, primary: false } : a)),
      { id, sector, name, whatsapp, primary: isPrimary },
    ]);
    this.newAttendantSector = '';
    this.newAttendantName = '';
    this.newAttendantWhatsapp = '';
    this.newAttendantPrimary = false;
  }

  setPrimaryAttendant(id: string): void {
    this.attendants.update((list) => list.map((a) => ({ ...a, primary: a.id === id })));
  }

  removeAttendant(id: string): void {
    this.attendants.update((list) => list.filter((a) => a.id !== id));
  }

  generateSmartSeo(): void {
    const name = this.form.controls.name.value?.trim() || 'Corretor de Imóveis';
    const city = this.form.controls.city.value?.trim() || 'sua cidade';
    const state = this.form.controls.state.value?.trim()?.toUpperCase() || '';
    const cityUf = state ? `${city} ${state}` : city;
    const secondary = (this.form.controls.seoSecondaryCities.value || '')
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    const title = `Imóveis em ${cityUf} | ${name}`.slice(0, 60);
    const description = `Encontre casas, apartamentos e terrenos em ${city}${secondary.length ? ' e região' : ''}. Compra, venda e locação com ${name}.`.slice(0, 160);
    const keywords = [
      `imóveis em ${city}`,
      `casas à venda em ${city}`,
      `apartamentos em ${city}`,
      `terrenos em ${city}`,
      `aluguel em ${city}`,
      `corretor de imóveis ${city}`,
      ...secondary.slice(0, 5).map((c) => `imóveis em ${c}`),
    ].join(', ');

    this.form.patchValue({
      seoTitle: title,
      seoDescription: description,
      seoKeywords: keywords,
    });
    this.ui.success('SEO gerado automaticamente! Clique em Salvar Alterações.');
  }

  private parseAttendants(raw?: string | null): BrokerAttendant[] {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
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
        facebook: raw.facebook || null,
        youtube: raw.youtube || null,
        linkedin: raw.linkedin || null,
        tiktok: raw.tiktok || null,
        website: raw.website || null,
        city: raw.city || null,
        state: raw.state ? raw.state.toUpperCase() : null,
        businessHours: raw.businessHours || null,
        aboutPhotoUrl: raw.aboutPhotoUrl || null,
        startedYear: raw.startedYear,
        customDomain: raw.customDomain?.trim() || null,
        attendantsJson: this.attendants().length > 0 ? JSON.stringify(this.attendants()) : null,
        seoTitle: raw.seoTitle?.trim() || null,
        seoDescription: raw.seoDescription?.trim() || null,
        seoKeywords: raw.seoKeywords?.trim() || null,
        seoSecondaryCities: raw.seoSecondaryCities?.trim() || null,
        ogImageUrl: raw.ogImageUrl?.trim() || null,
        googleAnalyticsId: raw.googleAnalyticsId?.trim() || null,
        metaPixelId: raw.metaPixelId?.trim() || null,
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
