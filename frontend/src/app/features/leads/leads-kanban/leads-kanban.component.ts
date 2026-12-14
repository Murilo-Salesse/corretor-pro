import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  CalendarCheck,
  CalendarClock,
  Clock,
  FileText,
  Lock,
  LucideAngularModule,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Trash2,
  X,
} from 'lucide-angular';
import {
  LEAD_INTERACTION_LABELS,
  LEAD_STAGES,
  Lead,
  LeadInteraction,
  LeadInteractionType,
  LeadStage,
} from '../../../core/models/lead.models';
import {
  PROPERTY_PURPOSE_LABELS,
  PROPERTY_TYPE_LABELS,
  PropertyPurpose,
  PropertySummary,
  PropertyType,
} from '../../../core/models/property.models';
import { AuthService } from '../../../core/services/auth.service';
import { LeadService } from '../../../core/services/lead.service';
import { PropertyService } from '../../../core/services/property.service';
import { TeamMember, TeamService } from '../../../core/services/team.service';
import { UiFeedbackService } from '../../../core/services/ui-feedback.service';
import { formatPhoneBR } from '../../../core/utils/phone-mask.util';
import { AppSelectComponent, SelectOption } from '../../../shared/components/app-select/app-select.component';

@Component({
  selector: 'app-leads-kanban',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, CurrencyPipe, DatePipe, RouterLink, LucideAngularModule, AppSelectComponent],
  template: `
    <div class="space-y-6 animate-fade-up">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-light text-[#1B2430]">Clientes &amp; Funil</h1>
          <div class="flex items-center gap-2 mt-1.5">
            <span class="w-12 h-[2px] bg-[#CFA041]"></span>
            <span class="text-xs text-slate-500">
              {{ isEssential() ? 'Gerencie seus clientes e contatos recebidos pelo portal' : 'Arraste os cards entre as etapas ou encontre imóveis compatíveis' }}
            </span>
          </div>
        </div>

        <button
          type="button"
          (click)="openCreateForm()"
          class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          {{ showForm() && !editingLeadId() ? 'Fechar formulário' : '+ Novo Cliente' }}
        </button>
      </div>

      <!-- KPI Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Leads Ativos</div>
          <div class="text-2xl font-bold text-[#1B2430] mt-1">{{ activeLeadsCount() }}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Visita / Proposta</div>
          <div class="text-2xl font-bold text-[#CFA041] mt-1">{{ hotLeadsCount() }}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Fechados</div>
          <div class="text-2xl font-bold text-emerald-700 mt-1">{{ closedWonCount() }}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-sm p-4 shadow-xs min-w-0">
          <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Potencial em Carteira</div>
          <div
            class="text-lg sm:text-xl lg:text-2xl font-bold text-[#1B2430] mt-1 truncate"
            [title]="(pipelineBudget() | currency:'BRL':'symbol':'1.0-0') || ''"
          >
            {{ formatCompactCurrency(pipelineBudget()) }}
          </div>
        </div>
      </div>

      <!-- Search (full width up to filters) & Source Filter -->
      <div class="bg-white border border-slate-200 rounded-sm p-3.5 shadow-xs flex flex-col sm:flex-row gap-3 items-center">
        <input
          type="text"
          [ngModel]="searchTerm()"
          (ngModelChange)="searchTerm.set($event)"
          placeholder="Buscar cliente por nome, telefone, e-mail ou imóvel..."
          class="w-full sm:flex-1 h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"
        />
        <div class="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          <button
            type="button"
            (click)="sourceFilter.set('ALL')"
            class="px-3.5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            [class]="sourceFilter() === 'ALL' ? 'bg-[#1B2430] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          >
            Todos
          </button>
          <button
            type="button"
            (click)="sourceFilter.set('PUBLIC_PORTAL')"
            class="px-3.5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            [class]="sourceFilter() === 'PUBLIC_PORTAL' ? 'bg-[#CFA041] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          >
            Portal
          </button>
          <button
            type="button"
            (click)="sourceFilter.set('MANUAL')"
            class="px-3.5 py-2 rounded-sm text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            [class]="sourceFilter() === 'MANUAL' ? 'bg-[#1B2430] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          >
            Manual
          </button>
        </div>
      </div>

      <!-- Create / Edit Lead Form -->
      @if (showForm()) {
        <form [formGroup]="form" (ngSubmit)="saveLead()" class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 shadow-xs space-y-4">
          <h2 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">
            {{ editingLeadId() ? 'Editar Cliente / Lead' : 'Cadastrar Novo Cliente / Lead' }}
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Nome *</label>
              <input formControlName="name" placeholder="Nome do cliente" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">WhatsApp / Telefone</label>
              <input formControlName="phone" (input)="onPhoneInput($event)" maxlength="15" placeholder="(18) 99999-9999" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">E-mail</label>
              <input type="email" formControlName="email" placeholder="cliente@email.com" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Interesse</label>
              <app-select formControlName="desiredPurpose" [options]="purposeOptions" placeholder="Qualquer" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Tipo de Imóvel</label>
              <app-select formControlName="desiredType" [options]="typeOptions" placeholder="Qualquer" />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Orçamento Máx. (R$)</label>
              <input type="number" formControlName="maxBudget" placeholder="500000" class="w-full h-10 px-3 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]" />
            </div>
            @if (isAgencyOwner()) {
              <div class="md:col-span-3 space-y-1">
                <label class="text-xs font-semibold uppercase text-slate-600">Atribuir a um corretor da equipe (opcional)</label>
                <app-select formControlName="assignedBrokerId" [options]="teamOptions()" placeholder="Imobiliária (padrão)" />
              </div>
            }
            <div class="md:col-span-3 space-y-1">
              <label class="text-xs font-semibold uppercase text-slate-600">Observações</label>
              <textarea formControlName="notes" rows="2" placeholder="O que o cliente procura..." class="w-full p-2.5 rounded-sm border border-slate-300 text-sm focus:outline-none focus:border-[#CFA041]"></textarea>
            </div>
          </div>

          <div class="flex justify-end gap-2">
            <button type="button" (click)="closeForm()" class="px-4 py-2 rounded-sm border border-slate-300 text-xs font-semibold uppercase text-slate-600 cursor-pointer">
              Cancelar
            </button>
            <button type="submit" [disabled]="saving() || form.invalid" class="px-5 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer">
              {{ saving() ? 'Salvando...' : (editingLeadId() ? 'Salvar Alterações' : 'Salvar Lead') }}
            </button>
          </div>
        </form>
      }

      <!-- Kanban Board (PRO/ENTERPRISE) or Simple List + Upgrade Lock (ESSENTIAL) -->
      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (n of [1, 2, 3, 4, 5, 6]; track n) {
            <div class="bg-white border border-slate-200 rounded-sm p-4 space-y-3 h-56 animate-pulse">
              <div class="h-4 w-28 bg-slate-200 rounded-sm"></div>
              <div class="h-16 bg-slate-100 rounded-sm"></div>
              <div class="h-16 bg-slate-100 rounded-sm"></div>
            </div>
          }
        </div>
      } @else if (isEssential()) {
        <div class="bg-amber-50/70 border border-amber-200 rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm bg-amber-100 text-amber-800 text-[11px] font-semibold uppercase tracking-wider">
              <lucide-icon [img]="Lock" class="w-3.5 h-3.5" />
              Plano Profissional
            </div>
            <h3 class="text-sm font-semibold text-[#1B2430]">O Funil Kanban visual está bloqueado no plano Essencial</h3>
            <p class="text-xs text-slate-600">
              No plano Essencial você gerencia seus clientes em lista. Faça upgrade para o <strong>Profissional</strong> para liberar o quadro Kanban (arrastar e soltar) e o Match Automático.
            </p>
          </div>
          <button
            type="button"
            (click)="ui.openUpgradeModal('o Funil Kanban de vendas')"
            class="shrink-0 px-5 py-2.5 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Melhorar plano →
          </button>
        </div>

        <!-- Simple List View for Essential Plan -->
        <div class="bg-white border border-slate-200 rounded-sm shadow-xs overflow-hidden">
          @if (filteredLeads().length === 0) {
            <div class="p-10 text-center text-sm text-slate-500">
              Nenhum cliente encontrado. Clique em <strong>+ Novo Cliente</strong> para cadastrar.
            </div>
          } @else {
            <div class="divide-y divide-slate-100">
              @for (lead of filteredLeads(); track lead.id) {
                <div class="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="h-10 w-10 shrink-0 rounded-full bg-[#1B2430] text-[#CFA041] flex items-center justify-center text-xs font-bold">
                      {{ initials(lead.name) }}
                    </div>
                    <div class="min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-semibold text-sm text-[#1B2430] truncate">{{ lead.name }}</span>
                        <span
                          class="px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase"
                          [class]="lead.source === 'PUBLIC_PORTAL' ? 'bg-[#CFA041]/15 text-[#9c7422]' : 'bg-slate-100 text-slate-600'"
                        >
                          {{ lead.source === 'PUBLIC_PORTAL' ? 'Portal' : 'Manual' }}
                        </span>
                        <span class="px-2 py-0.5 rounded-sm text-[10px] font-semibold uppercase bg-slate-100 text-slate-700">
                          {{ stageLabel(lead.stage) }}
                        </span>
                      </div>
                      <div class="flex items-center gap-3 text-xs text-slate-500 mt-0.5 flex-wrap">
                        @if (lead.phone) { <span>{{ lead.phone }}</span> }
                        @if (lead.email) { <span>{{ lead.email }}</span> }
                        @if (lead.maxBudget) {
                          <span class="text-[#1B2430] font-medium">Até {{ lead.maxBudget | currency:'BRL':'symbol':'1.0-0' }}</span>
                        }
                      </div>
                    </div>
                  </div>

                  <div class="flex items-center gap-2 shrink-0">
                    @if (whatsappUrl(lead); as wa) {
                      <a [href]="wa" target="_blank" rel="noopener" title="Abrir WhatsApp" class="h-8 w-8 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white flex items-center justify-center transition-colors">
                        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.11.55 4.17 1.6 5.99L0 24l6.22-1.63a11.9 11.9 0 0 0 5.84 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.43z"/></svg>
                      </a>
                    }
                    @if (lead.email) {
                      <a [href]="'mailto:' + lead.email" title="Enviar e-mail" class="h-8 w-8 rounded-sm bg-white border border-slate-300 hover:border-[#CFA041] text-[#1B2430] flex items-center justify-center transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                      </a>
                    }
                    <button
                      type="button"
                      (click)="openLeadDetail(lead)"
                      class="px-3 h-8 rounded-sm border border-[#CFA041] bg-[#CFA041]/10 hover:bg-[#CFA041]/20 text-xs font-semibold text-[#8a6518] cursor-pointer"
                    >
                      Ficha
                    </button>
                    <button
                      type="button"
                      (click)="openEditForm(lead)"
                      class="px-3 h-8 rounded-sm border border-slate-300 hover:border-[#1B2430] text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      (click)="deleteLead(lead)"
                      class="px-3 h-8 rounded-sm border border-rose-200 hover:bg-rose-50 text-xs font-semibold text-rose-600 cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
        @for (col of stages; track col.key) {
          <div
            class="bg-white border rounded-sm shadow-xs transition-all duration-200 border-t-4"
            [class]="col.accent + (dragOverStage() === col.key ? ' border-[#CFA041] ring-2 ring-[#CFA041]/30 bg-amber-50/20' : ' border-slate-200')"
            (dragover)="onDragOver($event, col.key)"
            (dragleave)="onDragLeave(col.key)"
            (drop)="onDrop($event, col.key)"
          >
            <div class="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 class="text-sm font-bold uppercase tracking-wider text-[#1B2430]">{{ col.label }}</h2>
              <span class="px-2.5 py-0.5 rounded-sm bg-slate-100 text-slate-600 text-xs font-semibold">
                {{ leadsByStage()[col.key].length }}
              </span>
            </div>

            <div class="p-3.5 space-y-3 min-h-[240px]">
              @for (lead of leadsByStage()[col.key]; track lead.id) {
                <div
                  draggable="true"
                  (dragstart)="onDragStart(lead)"
                  (dragend)="onDragEnd()"
                  class="bg-[#F6F7F9] border border-slate-200/90 rounded-sm p-4 space-y-3 hover:border-[#CFA041] hover:shadow-sm transition-all cursor-grab active:cursor-grabbing"
                >
                  <!-- Top row: Avatar + Name + Edit/Delete -->
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <div class="h-9 w-9 shrink-0 rounded-full bg-[#1B2430] text-[#CFA041] flex items-center justify-center text-xs font-bold">
                        {{ initials(lead.name) }}
                      </div>
                      <div class="min-w-0">
                        <div class="font-semibold text-sm text-[#1B2430] truncate">{{ lead.name }}</div>
                        <div class="flex items-center gap-1.5 mt-0.5">
                          <span
                            class="px-1.5 py-0.5 rounded-sm text-[10px] font-semibold uppercase"
                            [class]="lead.source === 'PUBLIC_PORTAL' ? 'bg-[#CFA041]/15 text-[#9c7422]' : 'bg-slate-200/80 text-slate-600'"
                          >
                            {{ lead.source === 'PUBLIC_PORTAL' ? 'Portal' : 'Manual' }}
                          </span>
                          @if (lead.brokerName && lead.brokerName !== auth.broker()?.name) {
                            <span class="px-1.5 py-0.5 rounded-sm text-[10px] font-semibold bg-blue-50 text-blue-700 truncate">
                              {{ lead.brokerName }}
                            </span>
                          }
                          @if (lead.phone) {
                            <span class="text-xs text-slate-500 truncate">{{ lead.phone }}</span>
                          }
                        </div>
                      </div>
                    </div>

                    <div class="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        (click)="openLeadDetail(lead)"
                        title="Abrir ficha e histórico de interações"
                        class="p-1 text-slate-400 hover:text-[#CFA041] transition-colors cursor-pointer"
                      >
                        <lucide-icon [img]="FileTextIcon" class="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        (click)="openEditForm(lead)"
                        title="Editar cliente"
                        class="p-1 text-slate-400 hover:text-[#1B2430] transition-colors cursor-pointer"
                      >
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path stroke-linecap="round" stroke-linejoin="round" d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      <button
                        type="button"
                        (click)="deleteLead(lead)"
                        title="Excluir"
                        class="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  <!-- Linked property -->
                  @if (lead.propertyTitle) {
                    <div class="text-xs bg-white border border-slate-200 rounded-sm px-2.5 py-1.5 text-slate-700">
                      <span class="font-bold text-[#CFA041]">{{ lead.propertyCode }}</span> • {{ lead.propertyTitle }}
                    </div>
                  }

                  <!-- Criteria tags -->
                  @if (lead.maxBudget || lead.desiredPurpose || lead.desiredType) {
                    <div class="flex flex-wrap gap-1.5 text-[11px]">
                      @if (lead.desiredPurpose) {
                        <span class="px-2 py-0.5 rounded-sm bg-white border border-slate-200 text-slate-700">
                          {{ purposeLabels[lead.desiredPurpose] }}
                        </span>
                      }
                      @if (lead.desiredType) {
                        <span class="px-2 py-0.5 rounded-sm bg-white border border-slate-200 text-slate-700">
                          {{ typeLabels[lead.desiredType] }}
                        </span>
                      }
                      @if (lead.maxBudget) {
                        <span class="px-2 py-0.5 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
                          Até {{ lead.maxBudget | currency:'BRL':'symbol':'1.0-0' }}
                        </span>
                      }
                    </div>
                  }

                  @if (lead.notes) {
                    <p class="text-xs text-slate-600 line-clamp-2">{{ lead.notes }}</p>
                  }

                  <!-- Actions Row: WhatsApp icon + Email icon + Match button -->
                  <div class="flex items-center gap-2 pt-1">
                    @if (whatsappUrl(lead); as wa) {
                      <a
                        [href]="wa"
                        target="_blank"
                        rel="noopener"
                        title="Abrir WhatsApp"
                        class="h-8 w-9 shrink-0 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white flex items-center justify-center transition-colors"
                      >
                        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.11.55 4.17 1.6 5.99L0 24l6.22-1.63a11.9 11.9 0 0 0 5.84 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.43zM12.07 21.84h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.69.97.99-3.6-.24-.37a9.86 9.86 0 0 1-1.52-5.3c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.44 9.88-9.93 9.88z"/>
                        </svg>
                      </a>
                    } @else {
                      <span
                        title="Sem telefone cadastrado"
                        class="h-8 w-9 shrink-0 rounded-sm bg-slate-200 text-slate-400 flex items-center justify-center cursor-not-allowed"
                      >
                        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.11.55 4.17 1.6 5.99L0 24l6.22-1.63a11.9 11.9 0 0 0 5.84 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.43z"/>
                        </svg>
                      </span>
                    }

                    @if (lead.email) {
                      <a
                        [href]="'mailto:' + lead.email"
                        title="Enviar e-mail"
                        class="h-8 w-9 shrink-0 rounded-sm bg-white border border-slate-300 hover:border-[#CFA041] text-[#1B2430] flex items-center justify-center transition-colors"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                        </svg>
                      </a>
                    } @else {
                      <span
                        title="Sem e-mail cadastrado"
                        class="h-8 w-9 shrink-0 rounded-sm bg-slate-200 text-slate-400 flex items-center justify-center cursor-not-allowed"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                        </svg>
                      </span>
                    }

                    @if (isEssential()) {
                      <button
                        type="button"
                        (click)="ui.openUpgradeModal('o Match Automático de imóveis')"
                        class="flex-1 h-8 rounded-sm bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        <lucide-icon [img]="Lock" class="w-3.5 h-3.5 inline-block mr-1 -mt-0.5" />
                        Match • Melhorar plano
                      </button>
                    } @else {
                      <button
                        type="button"
                        (click)="openMatches(lead)"
                        class="flex-1 h-8 rounded-sm bg-[#1B2430] hover:bg-slate-800 text-white text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Match ({{ countMatches(lead) }})
                      </button>
                    }
                  </div>
                  <!-- Mobile-friendly stage selector (since touch drag-and-drop is not supported on mobile) -->
                  <div class="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 shrink-0">Etapa:</span>
                    <select
                      [ngModel]="lead.stage"
                      (ngModelChange)="moveLeadStage(lead, $event)"
                      aria-label="Mover etapa do lead"
                      class="flex-1 h-8 px-2 rounded-sm border border-slate-300 bg-white text-xs font-medium text-[#1B2430] focus:outline-none focus:border-[#CFA041]"
                    >
                      @for (st of stages; track st.key) {
                        <option [value]="st.key">{{ st.label }}</option>
                      }
                    </select>
                  </div>
                </div>
              } @empty {
                <div class="text-center text-xs text-slate-400 py-10 border border-dashed border-slate-200 rounded-sm">
                  Arraste um lead para cá
                </div>
              }
            </div>
          </div>
        }
        </div>
      }
    </div>

    <!-- True Full-Viewport Slide-Over Drawer (outside animate-fade-up so fixed isn't trapped) -->
    @if (selectedLeadForMatch(); as lead) {
      <div class="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[1px] flex justify-end" (click)="selectedLeadForMatch.set(null)">
        <aside
          class="w-full max-w-md sm:max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-slide-in-right"
          (click)="$event.stopPropagation()"
        >
          <div class="px-6 py-5 bg-[#1B2430] text-white flex items-start justify-between border-b-2 border-[#CFA041]">
            <div>
              <span class="text-[11px] font-semibold uppercase tracking-widest text-[#CFA041]">Match Automático</span>
              <h2 class="text-lg font-semibold mt-0.5">Imóveis para {{ lead.name }}</h2>
            </div>
            <button
              type="button"
              (click)="selectedLeadForMatch.set(null)"
              class="h-8 w-8 rounded-sm hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div class="flex-1 overflow-y-auto p-6 space-y-3">
            @if (matchedProperties(lead).length === 0) {
              <div class="text-center py-12 text-sm text-slate-500">
                Nenhum imóvel disponível combina com os critérios deste cliente no momento.
              </div>
            } @else {
              @for (prop of matchedProperties(lead); track prop.id) {
                <div class="border border-slate-200 rounded-sm p-3.5 flex gap-3.5 items-center hover:border-[#CFA041] transition-colors">
                  <div class="w-20 h-20 shrink-0 rounded-sm bg-slate-100 overflow-hidden">
                    @if (prop.coverPhotoUrl) {
                      <img [src]="prop.coverPhotoUrl" [alt]="prop.title" class="w-full h-full object-cover" />
                    }
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs font-semibold text-[#CFA041]">{{ prop.code }} • {{ purposeLabels[prop.purpose] }}</div>
                    <div class="font-semibold text-sm text-[#1B2430] truncate">{{ prop.title }}</div>
                    <div class="text-xs text-slate-500 truncate">{{ prop.neighborhood ? prop.neighborhood + ', ' : '' }}{{ prop.city }}</div>
                    <div class="text-sm font-bold text-[#1B2430] mt-1">
                      @if (prop.salePrice) { {{ prop.salePrice | currency:'BRL':'symbol':'1.0-0' }} }
                      @if (prop.rentPrice) { {{ prop.rentPrice | currency:'BRL':'symbol':'1.0-0' }}/mês }
                    </div>
                  </div>
                  <div class="flex flex-col gap-1.5 shrink-0">
                    <a
                      [routerLink]="['/p', prop.id]"
                      target="_blank"
                      class="px-3 py-1.5 rounded-sm border border-[#1B2430] text-[#1B2430] hover:bg-[#1B2430] hover:text-white text-[11px] font-semibold uppercase text-center transition-colors"
                    >
                      Abrir
                    </a>
                    <button
                      type="button"
                      (click)="notifyClient(lead, prop)"
                      class="px-3 py-1.5 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white text-[11px] font-semibold uppercase text-center transition-colors cursor-pointer"
                    >
                      {{ notifiedPropId() === prop.id ? '✓ Copiado!' : 'Avisar cliente' }}
                    </button>
                  </div>
                </div>
              }
            }
          </div>
        </aside>
      </div>
    }

    <!-- Lead Detail + Interactions Drawer -->
    @if (selectedLeadDetail(); as lead) {
      <div class="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end" (click)="closeLeadDetail()">
        <aside
          class="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl flex flex-col animate-fade-up"
          (click)="$event.stopPropagation()"
        >
          <!-- Drawer Header -->
          <div class="px-6 py-5 bg-[#1B2430] text-white flex items-start justify-between gap-4 sticky top-0 z-10">
            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-12 h-12 rounded-full bg-[#CFA041] text-[#1B2430] flex items-center justify-center font-bold text-sm shrink-0">
                {{ initials(lead.name) }}
              </div>
              <div class="min-w-0">
                <h2 class="text-lg font-semibold truncate">{{ lead.name }}</h2>
                <div class="flex items-center gap-2 text-xs text-white/70 mt-0.5 flex-wrap">
                  <span>{{ lead.source === 'PUBLIC_PORTAL' ? 'Portal Público' : 'Cadastro Manual' }}</span>
                  <span>·</span>
                  <span class="text-[#CFA041] font-semibold">{{ stageLabel(lead.stage) }}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              (click)="closeLeadDetail()"
              class="p-1.5 rounded-sm text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <lucide-icon [img]="XIcon" class="w-5 h-5" />
            </button>
          </div>

          <div class="p-6 space-y-6 flex-1">
            <!-- Quick Action Bar -->
            <div class="flex flex-wrap items-center gap-2">
              @if (whatsappUrl(lead); as wa) {
                <a
                  [href]="wa"
                  target="_blank"
                  rel="noopener"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  <lucide-icon [img]="MessageCircleIcon" class="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              }
              <button
                type="button"
                (click)="closeLeadDetail(); openEditForm(lead)"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-slate-300 hover:border-[#1B2430] text-slate-700 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Editar lead
              </button>
            </div>

            <!-- Funnel Stage Selector -->
            <div class="space-y-2">
              <div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Etapa do funil de vendas</div>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                @for (st of stages; track st.key) {
                  <button
                    type="button"
                    (click)="changeDetailStage(lead, st.key)"
                    class="px-3 py-2 rounded-sm text-xs font-semibold border transition-colors cursor-pointer text-center"
                    [class]="lead.stage === st.key
                      ? 'bg-[#1B2430] text-white border-[#1B2430]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-[#CFA041]'"
                  >
                    {{ st.label }}
                  </button>
                }
              </div>
            </div>

            <!-- SLA Strip -->
            <div class="grid grid-cols-3 gap-3">
              <div class="p-3 rounded-sm bg-slate-50 border border-slate-200">
                <div class="text-[11px] text-slate-500">Tempo no funil</div>
                <div class="text-sm font-bold text-[#1B2430] mt-0.5">{{ formatTimeInFunnel(lead.createdAt) }}</div>
              </div>
              <div class="p-3 rounded-sm bg-slate-50 border border-slate-200">
                <div class="text-[11px] text-slate-500">Último contato</div>
                <div class="text-sm font-bold text-[#1B2430] mt-0.5">
                  @if (interactions().length > 0) {
                    {{ interactions()[0].createdAt | date:'dd/MM · HH:mm' }}
                  } @else {
                    —
                  }
                </div>
              </div>
              <div class="p-3 rounded-sm bg-slate-50 border border-slate-200">
                <div class="text-[11px] text-slate-500">Orçamento máx.</div>
                <div class="text-sm font-bold text-emerald-700 mt-0.5 truncate">
                  @if (lead.maxBudget) {
                    {{ formatCompactCurrency(lead.maxBudget) }}
                  } @else {
                    —
                  }
                </div>
              </div>
            </div>

            <!-- Contact Info & Reference Property -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="p-4 rounded-sm border border-slate-200 space-y-2 text-xs">
                <div class="font-semibold uppercase tracking-wider text-slate-500">Informações do contato</div>
                <div><span class="text-slate-400">Telefone:</span> <span class="font-medium text-slate-800">{{ lead.phone || '—' }}</span></div>
                <div><span class="text-slate-400">E-mail:</span> <span class="font-medium text-slate-800">{{ lead.email || '—' }}</span></div>
                <div><span class="text-slate-400">Entrada:</span> <span class="font-medium text-slate-800">{{ lead.createdAt | date:'dd/MM/yyyy, HH:mm' }}</span></div>
                @if (lead.notes) {
                  <div class="pt-1 border-t border-slate-100 text-slate-600">{{ lead.notes }}</div>
                }
              </div>

              <div class="p-4 rounded-sm border border-slate-200 space-y-2 text-xs">
                <div class="font-semibold uppercase tracking-wider text-slate-500">Imóvel de referência</div>
                @if (lead.propertyId && lead.propertyTitle) {
                  <div class="font-semibold text-[#1B2430]">{{ lead.propertyTitle }}</div>
                  <div class="text-[#CFA041] font-bold">{{ lead.propertyCode }}</div>
                  <a
                    [routerLink]="['/properties', lead.propertyId, 'edit']"
                    (click)="closeLeadDetail()"
                    class="inline-block mt-1 text-xs font-semibold text-[#1B2430] hover:text-[#CFA041] underline"
                  >
                    Visualizar imóvel →
                  </a>
                } @else {
                  <p class="text-slate-400">Nenhum imóvel vinculado diretamente.</p>
                }
              </div>
            </div>

            <!-- Interactions Timeline -->
            <div class="space-y-4 pt-2 border-t border-slate-200">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-semibold uppercase tracking-wider text-[#1B2430]">Histórico de Interações</h3>
                <span class="text-xs text-slate-400">{{ interactions().length }} registro(s)</span>
              </div>

              <!-- Add Interaction Form -->
              <div class="p-4 rounded-sm bg-slate-50 border border-slate-200 space-y-3">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div class="sm:col-span-1">
                    <app-select
                      [ngModel]="newInteractionType()"
                      (ngModelChange)="newInteractionType.set($event)"
                      [options]="interactionTypeOptions"
                      placeholder="Tipo de interação"
                    />
                  </div>
                  <div class="sm:col-span-2">
                    <input
                      type="text"
                      [ngModel]="newInteractionContent()"
                      (ngModelChange)="newInteractionContent.set($event)"
                      (keyup.enter)="submitInteraction()"
                      placeholder="Registre o que foi conversado ou combinado com o cliente..."
                      class="w-full h-10 px-3 rounded-sm border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#CFA041]"
                    />
                  </div>
                </div>
                <div class="flex justify-end">
                  <button
                    type="button"
                    [disabled]="savingInteraction() || !newInteractionContent().trim()"
                    (click)="submitInteraction()"
                    class="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#CFA041] hover:bg-[#b88c35] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    <lucide-icon [img]="PlusIcon" class="w-3.5 h-3.5" />
                    {{ savingInteraction() ? 'Salvando...' : 'Nova Interação' }}
                  </button>
                </div>
              </div>

              <!-- Timeline List -->
              @if (loadingInteractions()) {
                <div class="space-y-2">
                  @for (n of [1, 2]; track n) {
                    <div class="h-16 bg-slate-100 rounded-sm animate-pulse"></div>
                  }
                </div>
              } @else if (interactions().length === 0) {
                <div class="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-sm">
                  Nenhuma interação registrada ainda. Use o campo acima para anotar ligações, mensagens ou visitas.
                </div>
              } @else {
                <div class="space-y-2.5">
                  @for (item of interactions(); track item.id) {
                    <div class="p-3.5 rounded-sm border border-slate-200 bg-white flex items-start justify-between gap-3">
                      <div class="flex items-start gap-3 min-w-0">
                        <div class="w-8 h-8 rounded-full bg-slate-100 text-[#1B2430] flex items-center justify-center shrink-0 mt-0.5">
                          <lucide-icon [img]="interactionIcon(item.type)" class="w-4 h-4 text-[#CFA041]" />
                        </div>
                        <div class="min-w-0">
                          <div class="flex items-center gap-2 flex-wrap">
                            <span class="text-xs font-semibold text-[#1B2430]">{{ interactionLabels[item.type] }}</span>
                            <span class="text-[11px] text-slate-400">
                              {{ item.createdAt | date:'dd/MM/yyyy · HH:mm' }}
                              @if (item.authorName) { · {{ item.authorName }} }
                            </span>
                          </div>
                          <p class="text-xs text-slate-700 mt-1 whitespace-pre-line">{{ item.content }}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        (click)="removeInteraction(item)"
                        title="Excluir registro"
                        class="p-1 text-slate-400 hover:text-red-600 cursor-pointer shrink-0"
                      >
                        <lucide-icon [img]="Trash2Icon" class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </aside>
      </div>
    }
  `,
})
export class LeadsKanbanComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly leadService = inject(LeadService);
  private readonly propertyService = inject(PropertyService);
  private readonly teamService = inject(TeamService);
  readonly auth = inject(AuthService);
  readonly ui = inject(UiFeedbackService);
  readonly teamMembers = signal<TeamMember[]>([]);
  readonly teamOptions = computed<SelectOption[]>(() => [
    { value: '', label: 'Imobiliária (padrão)' },
    ...this.teamMembers().filter((m) => m.active).map((m) => ({ value: m.id, label: m.name })),
  ]);

  isAgencyOwner(): boolean {
    const b = this.auth.broker();
    return !!b && !b.agencyId && (b.plan === 'ENTERPRISE' || b.role === 'ADMIN');
  }

  isEssential(): boolean {
    return this.auth.broker()?.plan === 'ESSENTIAL';
  }

  readonly stages = LEAD_STAGES;
  readonly typeEntries = Object.entries(PROPERTY_TYPE_LABELS);
  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly purposeLabels = PROPERTY_PURPOSE_LABELS;

  readonly leads = signal<Lead[]>([]);
  readonly loading = signal(true);
  readonly availableProperties = signal<PropertySummary[]>([]);
  readonly Lock = Lock;
  readonly purposeOptions: SelectOption[] = [
    { value: '', label: 'Qualquer' },
    { value: 'SALE', label: 'Comprar' },
    { value: 'RENT', label: 'Alugar' },
  ];
  readonly typeOptions: SelectOption[] = [
    { value: '', label: 'Qualquer' },
    ...(Object.entries(PROPERTY_TYPE_LABELS) as [PropertyType, string][]).map(([value, label]) => ({ value, label })),
  ];
  readonly showForm = signal(false);
  readonly editingLeadId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly searchTerm = signal('');
  readonly sourceFilter = signal<'ALL' | 'PUBLIC_PORTAL' | 'MANUAL'>('ALL');

  readonly draggedLead = signal<Lead | null>(null);
  readonly dragOverStage = signal<LeadStage | null>(null);
  readonly selectedLeadForMatch = signal<Lead | null>(null);

  // Lead Detail Drawer & Interactions
  readonly selectedLeadDetail = signal<Lead | null>(null);
  readonly interactions = signal<LeadInteraction[]>([]);
  readonly loadingInteractions = signal(false);
  readonly savingInteraction = signal(false);
  readonly newInteractionType = signal<LeadInteractionType>('NOTE');
  readonly newInteractionContent = signal('');

  readonly FileTextIcon = FileText;
  readonly XIcon = X;
  readonly PlusIcon = Plus;
  readonly Trash2Icon = Trash2;
  readonly MessageCircleIcon = MessageCircle;
  readonly PhoneIcon = Phone;
  readonly MailIcon = Mail;
  readonly CalendarClockIcon = CalendarClock;
  readonly CalendarCheckIcon = CalendarCheck;
  readonly ClockIcon = Clock;
  readonly interactionLabels = LEAD_INTERACTION_LABELS;
  readonly interactionTypeOptions: SelectOption[] = (
    Object.entries(LEAD_INTERACTION_LABELS) as [LeadInteractionType, string][]
  ).map(([value, label]) => ({ value, label }));

  openLeadDetail(lead: Lead): void {
    this.selectedLeadDetail.set(lead);
    this.newInteractionType.set('NOTE');
    this.newInteractionContent.set('');
    this.loadingInteractions.set(true);
    this.leadService.listInteractions(lead.id).subscribe({
      next: (list) => {
        this.interactions.set(list);
        this.loadingInteractions.set(false);
      },
      error: () => {
        this.interactions.set([]);
        this.loadingInteractions.set(false);
      },
    });
  }

  closeLeadDetail(): void {
    this.selectedLeadDetail.set(null);
  }

  changeDetailStage(lead: Lead, stage: LeadStage): void {
    if (lead.stage === stage) return;
    this.leadService.updateStage(lead.id, stage).subscribe({
      next: (updated) => {
        this.selectedLeadDetail.set(updated);
        this.leads.update((list) => list.map((l) => (l.id === updated.id ? updated : l)));
        this.ui.success(`Etapa atualizada para "${this.stageLabel(stage)}".`);
      },
      error: () => this.ui.error('Não foi possível atualizar a etapa.'),
    });
  }

  submitInteraction(): void {
    const lead = this.selectedLeadDetail();
    const content = this.newInteractionContent().trim();
    if (!lead || !content) return;
    this.savingInteraction.set(true);
    this.leadService.addInteraction(lead.id, this.newInteractionType(), content).subscribe({
      next: (created) => {
        this.interactions.update((list) => [created, ...list]);
        this.newInteractionContent.set('');
        this.savingInteraction.set(false);
        this.ui.success('Interação registrada!');
      },
      error: () => {
        this.savingInteraction.set(false);
        this.ui.error('Não foi possível salvar a interação.');
      },
    });
  }

  removeInteraction(item: LeadInteraction): void {
    const lead = this.selectedLeadDetail();
    if (!lead) return;
    this.leadService.deleteInteraction(lead.id, item.id).subscribe({
      next: () => {
        this.interactions.update((list) => list.filter((i) => i.id !== item.id));
        this.ui.success('Registro removido.');
      },
      error: () => this.ui.error('Não foi possível remover o registro.'),
    });
  }

  interactionIcon(type: LeadInteractionType) {
    switch (type) {
      case 'PHONE':
        return this.PhoneIcon;
      case 'WHATSAPP':
        return this.MessageCircleIcon;
      case 'EMAIL':
        return this.MailIcon;
      case 'VISIT_SCHEDULED':
        return this.CalendarClockIcon;
      case 'VISIT_COMPLETED':
        return this.CalendarCheckIcon;
      default:
        return this.FileTextIcon;
    }
  }

  formatTimeInFunnel(iso: string): string {
    const diffMs = Math.max(0, Date.now() - new Date(iso).getTime());
    const totalHours = Math.floor(diffMs / (60 * 60 * 1000));
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    if (days === 0) return `${hours}h`;
    return `${days}d ${hours}h`;
  }
  readonly notifiedPropId = signal<string | null>(null);

  readonly filteredLeads = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const src = this.sourceFilter();
    return this.leads().filter((l) => {
      if (src !== 'ALL' && l.source !== src) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        (l.phone?.toLowerCase().includes(q) ?? false) ||
        (l.email?.toLowerCase().includes(q) ?? false) ||
        (l.propertyTitle?.toLowerCase().includes(q) ?? false) ||
        (l.propertyCode?.toLowerCase().includes(q) ?? false)
      );
    });
  });

  readonly leadsByStage = computed(() => {
    const grouped: Record<LeadStage, Lead[]> = {
      NEW: [],
      CONTACTED: [],
      VISIT: [],
      PROPOSAL: [],
      CLOSED_WON: [],
      CLOSED_LOST: [],
    };
    for (const lead of this.filteredLeads()) {
      grouped[lead.stage].push(lead);
    }
    return grouped;
  });

  readonly activeLeadsCount = computed(
    () => this.leads().filter((l) => l.stage !== 'CLOSED_WON' && l.stage !== 'CLOSED_LOST').length,
  );
  readonly hotLeadsCount = computed(
    () => this.leads().filter((l) => l.stage === 'VISIT' || l.stage === 'PROPOSAL').length,
  );
  readonly closedWonCount = computed(() => this.leads().filter((l) => l.stage === 'CLOSED_WON').length);
  readonly pipelineBudget = computed(() =>
    this.leads()
      .filter((l) => l.stage !== 'CLOSED_LOST' && l.maxBudget)
      .reduce((acc, l) => acc + (l.maxBudget ?? 0), 0),
  );

  readonly form = this.fb.group({
    name: ['', Validators.required],
    phone: [''],
    email: ['', Validators.email],
    desiredPurpose: ['' as PropertyPurpose | ''],
    desiredType: ['' as PropertyType | ''],
    maxBudget: [null as number | null],
    assignedBrokerId: [''],
    notes: [''],
  });

  ngOnInit(): void {
    this.loadLeads();
    this.propertyService.list({ status: 'AVAILABLE', size: 100 }).subscribe((res) => {
      this.availableProperties.set(res.content);
    });
    if (this.isAgencyOwner()) {
      this.teamService.list().subscribe((list) => this.teamMembers.set(list));
    }
  }

  loadLeads(): void {
    this.leadService.list().subscribe({
      next: (list) => {
        this.leads.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = formatPhoneBR(input.value);
    input.value = formatted;
    this.form.controls.phone.setValue(formatted, { emitEvent: false });
  }

  openCreateForm(): void {
    if (this.showForm() && !this.editingLeadId()) {
      this.closeForm();
      return;
    }
    this.editingLeadId.set(null);
    this.form.reset({
      name: '',
      phone: '',
      email: '',
      desiredPurpose: '',
      desiredType: '',
      maxBudget: null,
      notes: '',
    });
    this.showForm.set(true);
  }

  openEditForm(lead: Lead): void {
    this.editingLeadId.set(lead.id);
    this.form.patchValue({
      name: lead.name,
      phone: lead.phone ?? '',
      email: lead.email ?? '',
      desiredPurpose: lead.desiredPurpose ?? '',
      desiredType: lead.desiredType ?? '',
      maxBudget: lead.maxBudget,
      notes: lead.notes ?? '',
    });
    this.showForm.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingLeadId.set(null);
    this.form.reset();
  }

  saveLead(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = {
      name: raw.name!,
      phone: raw.phone?.trim() || null,
      email: raw.email?.trim() || null,
      desiredPurpose: raw.desiredPurpose || null,
      desiredType: raw.desiredType || null,
      maxBudget: raw.maxBudget,
      assignedBrokerId: raw.assignedBrokerId || null,
      notes: raw.notes?.trim() || null,
    };

    const id = this.editingLeadId();
    const req$ = id ? this.leadService.update(id, payload) : this.leadService.create(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.ui.success(id ? 'Lead atualizado com sucesso!' : 'Novo lead cadastrado!');
        this.closeForm();
        this.loadLeads();
      },
      error: () => {
        this.saving.set(false);
        this.ui.error('Não foi possível salvar o lead.');
      },
    });
  }

  onDragStart(lead: Lead): void {
    this.draggedLead.set(lead);
  }

  onDragEnd(): void {
    this.draggedLead.set(null);
    this.dragOverStage.set(null);
  }

  onDragOver(event: DragEvent, stage: LeadStage): void {
    event.preventDefault();
    this.dragOverStage.set(stage);
  }

  onDragLeave(stage: LeadStage): void {
    if (this.dragOverStage() === stage) {
      this.dragOverStage.set(null);
    }
  }

  onDrop(event: DragEvent, targetStage: LeadStage): void {
    event.preventDefault();
    const lead = this.draggedLead();
    this.dragOverStage.set(null);
    this.draggedLead.set(null);
    if (lead && lead.stage !== targetStage) {
      this.moveLeadStage(lead, targetStage);
    }
  }

  moveLeadStage(lead: Lead, targetStage: LeadStage): void {
    if (!lead || lead.stage === targetStage) return;
    const stageLabel = this.stages.find((s) => s.key === targetStage)?.label ?? targetStage;
    this.leadService.updateStage(lead.id, targetStage).subscribe({
      next: () => {
        this.ui.info(`${lead.name} movido para "${stageLabel}".`);
        this.loadLeads();
      },
      error: () => this.ui.error('Não foi possível mover o lead.'),
    });
  }

  formatCompactCurrency(value: number): string {
    if (!value) return 'R$ 0';
    if (value >= 1_000_000_000) {
      return `R$ ${(value / 1_000_000_000).toFixed(1).replace('.', ',')} bi`;
    }
    if (value >= 1_000_000) {
      return `R$ ${(value / 1_000_000).toFixed(1).replace('.', ',')} mi`;
    }
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(value);
  }

  async deleteLead(lead: Lead): Promise<void> {
    const confirmed = await this.ui.confirm({
      title: 'Excluir cliente',
      message: `Tem certeza que deseja excluir o lead "${lead.name}" do funil?`,
      confirmLabel: 'Excluir',
      danger: true,
    });
    if (!confirmed) return;

    this.leadService.delete(lead.id).subscribe({
      next: () => {
        this.ui.success('Lead excluído com sucesso.');
        this.loadLeads();
      },
      error: () => this.ui.error('Não foi possível excluir o lead.'),
    });
  }

  openMatches(lead: Lead): void {
    this.selectedLeadForMatch.set(lead);
  }

  notifyClient(lead: Lead, prop: PropertySummary): void {
    const link = `${window.location.origin}/p/${prop.id}`;
    const price = prop.salePrice
      ? prop.salePrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
      : prop.rentPrice
        ? `${prop.rentPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}/mês`
        : '';
    const message = `Olá ${lead.name}! Separei este imóvel que combina com o que você procura:\n\n🏠 ${prop.title} (${prop.code})\n📍 ${prop.neighborhood ? prop.neighborhood + ', ' : ''}${prop.city}/${prop.state}${price ? '\n💰 ' + price : ''}\n\nVeja fotos e detalhes: ${link}`;

    const wa = this.whatsappUrl(lead);
    if (wa) {
      window.open(`${wa}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
      return;
    }
    if (lead.email) {
      window.location.href = `mailto:${lead.email}?subject=${encodeURIComponent('Imóvel selecionado para você: ' + prop.title)}&body=${encodeURIComponent(message)}`;
      return;
    }
    navigator.clipboard.writeText(message);
    this.notifiedPropId.set(prop.id);
    this.ui.success('Mensagem com detalhes do imóvel copiada!');
    setTimeout(() => this.notifiedPropId.set(null), 2000);
  }

  matchedProperties(lead: Lead): PropertySummary[] {
    return this.availableProperties().filter((p) => {
      if (lead.desiredPurpose) {
        if (lead.desiredPurpose === 'SALE' && p.purpose === 'RENT') return false;
        if (lead.desiredPurpose === 'RENT' && p.purpose === 'SALE') return false;
      }
      if (lead.desiredType && p.type !== lead.desiredType) return false;
      if (lead.maxBudget) {
        const relevantPrice =
          lead.desiredPurpose === 'RENT' ? p.rentPrice : p.salePrice ?? p.rentPrice;
        if (relevantPrice && relevantPrice > lead.maxBudget * 1.1) return false;
      }
      return true;
    });
  }

  countMatches(lead: Lead): number {
    return this.matchedProperties(lead).length;
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  stageLabel(stage: LeadStage): string {
    return this.stages.find((s) => s.key === stage)?.label ?? stage;
  }

  whatsappUrl(lead: Lead): string | null {
    const digits = lead.phone?.replace(/\D/g, '');
    if (!digits) return null;
    const full = digits.startsWith('55') ? digits : `55${digits}`;
    return `https://wa.me/${full}`;
  }
}
