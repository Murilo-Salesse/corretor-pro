import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  LucideAngularModule,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  User,
  Users,
  UsersRound,
  Wallet,
  X,
} from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { LeadService } from '../../core/services/lead.service';
import { UiFeedbackService } from '../../core/services/ui-feedback.service';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';

const SIDEBAR_COLLAPSED_KEY = 'kaza_sidebar_collapsed';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrandLogoComponent, LucideAngularModule],
  template: `
    <div class="min-h-screen flex bg-[#F6F7F9] text-slate-800">
      <!-- Desktop Fixed Sidebar -->
      <aside
        aria-label="Menu principal"
        class="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 bg-[#1B2230] text-white border-r border-white/10 z-40 transition-all duration-200"
        [class]="sidebarCollapsed() ? 'lg:w-20' : 'lg:w-64'"
      >
        <!-- Brand Header + Collapse Toggle -->
        <div
          class="h-16 flex items-center border-b border-white/10 shrink-0"
          [class]="sidebarCollapsed() ? 'justify-center px-2' : 'justify-between px-4'"
        >
          @if (!sidebarCollapsed()) {
            <a
              [routerLink]="auth.isAdmin() ? '/admin/brokers' : '/dashboard'"
              class="hover:opacity-90 transition-opacity"
            >
              <app-brand-logo theme="dark" size="sm" />
            </a>
          }
          <button
            type="button"
            (click)="toggleSidebar()"
            [title]="sidebarCollapsed() ? 'Expandir menu' : 'Recolher menu'"
            [attr.aria-label]="sidebarCollapsed() ? 'Expandir menu' : 'Recolher menu'"
            class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <lucide-icon [img]="sidebarCollapsed() ? PanelLeftOpenIcon : PanelLeftCloseIcon" [size]="18"></lucide-icon>
          </button>
        </div>

        <!-- User Profile Card -->
        @if (auth.broker(); as broker) {
          <div
            class="border-b border-white/10 shrink-0"
            [class]="sidebarCollapsed() ? 'px-2 py-3 flex justify-center' : 'px-4 py-4'"
          >
            @if (sidebarCollapsed()) {
              <a
                routerLink="/profile"
                [title]="broker.name + ' (' + planLabel() + ')'"
                class="block hover:opacity-90 transition-opacity"
              >
                @if (broker.logoUrl) {
                  <img
                    [src]="broker.logoUrl"
                    [alt]="broker.name"
                    class="h-10 w-10 rounded-full object-cover ring-2 ring-[#C9A24B]/40 bg-white"
                  />
                } @else {
                  <div
                    class="h-10 w-10 rounded-full bg-[#C9A24B]/20 text-[#C9A24B] ring-1 ring-[#C9A24B]/40 flex items-center justify-center font-bold text-sm"
                  >
                    {{ initials() }}
                  </div>
                }
              </a>
            } @else {
              <div class="flex items-center gap-3 p-2 rounded-lg bg-white/[0.04] border border-white/[0.06]">
                @if (broker.logoUrl) {
                  <img
                    [src]="broker.logoUrl"
                    [alt]="broker.name"
                    class="h-10 w-10 rounded-full object-cover shrink-0 ring-2 ring-[#C9A24B]/40 bg-white"
                  />
                } @else {
                  <div
                    class="h-10 w-10 rounded-full shrink-0 bg-[#C9A24B]/20 text-[#C9A24B] ring-1 ring-[#C9A24B]/40 flex items-center justify-center font-bold text-sm"
                  >
                    {{ initials() }}
                  </div>
                }
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold text-white truncate leading-tight">{{ broker.name }}</p>
                  <p class="text-[11px] text-slate-400 truncate mt-0.5">{{ broker.email }}</p>
                  <span
                    class="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[#C9A24B]/15 text-[#C9A24B]"
                  >
                    {{ planLabel() }}
                  </span>
                </div>
              </div>
            }
          </div>
        }

        <!-- Navigation -->
        <nav
          class="flex-1 overflow-y-auto py-4 space-y-5"
          [class]="sidebarCollapsed() ? 'px-2' : 'px-3'"
          role="navigation"
        >
          @if (auth.isAdmin()) {
            <div>
              @if (!sidebarCollapsed()) {
                <p class="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  Administração
                </p>
              }
              <div class="space-y-1">
                <a
                  routerLink="/admin/brokers"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Painel Admin (SaaS)' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="ShieldIcon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Painel Admin (SaaS)</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
                <a
                  routerLink="/profile"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Minha Conta' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="UserIcon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Minha Conta</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
              </div>
            </div>
          } @else {
            <!-- Operação -->
            <div>
              @if (!sidebarCollapsed()) {
                <p class="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  Operação
                </p>
              }
              <div class="space-y-1">
                <a
                  routerLink="/dashboard"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Início' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="LayoutDashboardIcon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Início</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
                <a
                  routerLink="/properties"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Imóveis' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="Building2Icon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Imóveis</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
                <a
                  routerLink="/leads"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Clientes' : ''"
                  class="relative group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="UsersIcon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (sidebarCollapsed()) {
                    @if (newLeadsCount() > 0) {
                      <span class="absolute top-1.5 right-3 px-1 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-bold leading-none">
                        {{ newLeadsCount() }}
                      </span>
                    }
                  } @else {
                    <span class="truncate">Clientes</span>
                    @if (newLeadsCount() > 0) {
                      <span class="ml-auto px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold leading-none">
                        {{ newLeadsCount() }}
                      </span>
                    } @else {
                      <lucide-icon
                        [img]="ChevronRightIcon"
                        [size]="15"
                        class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                      ></lucide-icon>
                    }
                  }
                </a>
                <a
                  routerLink="/visits"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Visitas' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="CalendarCheckIcon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Visitas</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
                <a
                  routerLink="/operations"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Propostas' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="FileTextIcon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Propostas</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
              </div>
            </div>

            <!-- Gestão -->
            <div [class]="sidebarCollapsed() ? 'pt-3 border-t border-white/10' : ''">
              @if (!sidebarCollapsed()) {
                <p class="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  Gestão
                </p>
              }
              <div class="space-y-1">
                <a
                  routerLink="/finance"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Financeiro' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="WalletIcon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Financeiro</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
                @if (!auth.broker()?.agencyId && (auth.broker()?.plan === 'ENTERPRISE' || auth.isAdmin())) {
                  <a
                    routerLink="/team"
                    routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                    [title]="sidebarCollapsed() ? 'Equipe' : ''"
                    class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                    [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                  >
                    <lucide-icon [img]="UsersRoundIcon" [size]="18" class="shrink-0"></lucide-icon>
                    @if (!sidebarCollapsed()) {
                      <span class="truncate">Equipe</span>
                      <lucide-icon
                        [img]="ChevronRightIcon"
                        [size]="15"
                        class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                      ></lucide-icon>
                    }
                  </a>
                }
                <a
                  routerLink="/metrics"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Métricas' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="BarChart3Icon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Métricas</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
              </div>
            </div>

            <!-- Conta -->
            <div class="pt-3 border-t border-white/10">
              @if (!sidebarCollapsed()) {
                <p class="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  Conta
                </p>
              }
              <div class="space-y-1">
                <a
                  routerLink="/profile"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  [title]="sidebarCollapsed() ? 'Meu Perfil' : ''"
                  class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                  [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                >
                  <lucide-icon [img]="UserIcon" [size]="18" class="shrink-0"></lucide-icon>
                  @if (!sidebarCollapsed()) {
                    <span class="truncate">Meu Perfil</span>
                    <lucide-icon
                      [img]="ChevronRightIcon"
                      [size]="15"
                      class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                    ></lucide-icon>
                  }
                </a>
                @if (!auth.broker()?.agencyId) {
                  <a
                    routerLink="/subscription"
                    routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                    [title]="sidebarCollapsed() ? 'Assinatura' : ''"
                    class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                    [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                  >
                    <lucide-icon [img]="CreditCardIcon" [size]="18" class="shrink-0"></lucide-icon>
                    @if (!sidebarCollapsed()) {
                      <span class="truncate">Assinatura</span>
                      <lucide-icon
                        [img]="ChevronRightIcon"
                        [size]="15"
                        class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                      ></lucide-icon>
                    }
                  </a>
                }
                @if (portalUrl(); as url) {
                  <a
                    [href]="url"
                    target="_blank"
                    rel="noopener noreferrer"
                    [title]="sidebarCollapsed() ? 'Ver Portal Público' : ''"
                    class="group flex items-center rounded-lg py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors"
                    [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
                  >
                    <lucide-icon [img]="ExternalLinkIcon" [size]="18" class="shrink-0"></lucide-icon>
                    @if (!sidebarCollapsed()) {
                      <span class="truncate">Ver Portal Público</span>
                      <lucide-icon
                        [img]="ChevronRightIcon"
                        [size]="15"
                        class="ml-auto opacity-0 group-hover:opacity-70 transition-opacity shrink-0"
                      ></lucide-icon>
                    }
                  </a>
                }
              </div>
            </div>
          }
        </nav>

        <!-- Logout Footer -->
        <div class="p-3 border-t border-white/10 shrink-0">
          <button
            type="button"
            (click)="auth.logout()"
            [title]="sidebarCollapsed() ? 'Sair da conta' : ''"
            class="group flex w-full items-center rounded-lg py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
            [class]="sidebarCollapsed() ? 'justify-center px-0' : 'gap-3 px-3'"
          >
            <lucide-icon [img]="LogOutIcon" [size]="18" class="shrink-0"></lucide-icon>
            @if (!sidebarCollapsed()) {
              <span>Sair da conta</span>
            }
          </button>
        </div>
      </aside>

      <!-- Mobile / Tablet Slide-over Drawer -->
      @if (mobileMenuOpen()) {
        <div class="lg:hidden fixed inset-0 z-50 flex">
          <div
            class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            (click)="mobileMenuOpen.set(false)"
          ></div>

          <aside
            aria-label="Menu mobile"
            class="relative w-72 max-w-[85vw] h-full bg-[#1B2230] text-white flex flex-col shadow-2xl z-10"
          >
            <div class="h-14 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
              <a
                [routerLink]="auth.isAdmin() ? '/admin/brokers' : '/dashboard'"
                (click)="mobileMenuOpen.set(false)"
              >
                <app-brand-logo theme="dark" size="sm" />
              </a>
              <button
                type="button"
                (click)="mobileMenuOpen.set(false)"
                class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Fechar menu"
              >
                <lucide-icon [img]="XIcon" [size]="20"></lucide-icon>
              </button>
            </div>

            @if (auth.broker(); as broker) {
              <div class="px-4 py-3.5 border-b border-white/10 shrink-0">
                <div class="flex items-center gap-3">
                  @if (broker.logoUrl) {
                    <img
                      [src]="broker.logoUrl"
                      [alt]="broker.name"
                      class="h-10 w-10 rounded-full object-cover shrink-0 ring-2 ring-[#C9A24B]/40 bg-white"
                    />
                  } @else {
                    <div
                      class="h-10 w-10 rounded-full shrink-0 bg-[#C9A24B]/20 text-[#C9A24B] ring-1 ring-[#C9A24B]/40 flex items-center justify-center font-bold text-sm"
                    >
                      {{ initials() }}
                    </div>
                  }
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-semibold text-white truncate">{{ broker.name }}</p>
                    <p class="text-xs text-slate-400 truncate">{{ broker.email }}</p>
                  </div>
                </div>
              </div>
            }

            <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              @if (auth.isAdmin()) {
                <a
                  routerLink="/admin/brokers"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="ShieldIcon" [size]="18"></lucide-icon>
                  <span>Painel Admin (SaaS)</span>
                </a>
                <a
                  routerLink="/profile"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="UserIcon" [size]="18"></lucide-icon>
                  <span>Minha Conta</span>
                </a>
              } @else {
                <a
                  routerLink="/dashboard"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="LayoutDashboardIcon" [size]="18"></lucide-icon>
                  <span>Início</span>
                </a>
                <a
                  routerLink="/properties"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="Building2Icon" [size]="18"></lucide-icon>
                  <span>Imóveis</span>
                </a>
                <a
                  routerLink="/leads"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="UsersIcon" [size]="18"></lucide-icon>
                  <span>Clientes</span>
                  @if (newLeadsCount() > 0) {
                    <span class="ml-auto px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold">
                      {{ newLeadsCount() }}
                    </span>
                  }
                </a>
                <a
                  routerLink="/visits"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="CalendarCheckIcon" [size]="18"></lucide-icon>
                  <span>Visitas</span>
                </a>
                <a
                  routerLink="/operations"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="FileTextIcon" [size]="18"></lucide-icon>
                  <span>Propostas</span>
                </a>
                <a
                  routerLink="/finance"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="WalletIcon" [size]="18"></lucide-icon>
                  <span>Financeiro</span>
                </a>
                @if (!auth.broker()?.agencyId && (auth.broker()?.plan === 'ENTERPRISE' || auth.isAdmin())) {
                  <a
                    routerLink="/team"
                    routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                    (click)="mobileMenuOpen.set(false)"
                    class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  >
                    <lucide-icon [img]="UsersRoundIcon" [size]="18"></lucide-icon>
                    <span>Equipe</span>
                  </a>
                }
                <a
                  routerLink="/metrics"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="BarChart3Icon" [size]="18"></lucide-icon>
                  <span>Métricas</span>
                </a>
                <div class="my-3 border-t border-white/10"></div>
                <a
                  routerLink="/profile"
                  routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                  (click)="mobileMenuOpen.set(false)"
                  class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                >
                  <lucide-icon [img]="UserIcon" [size]="18"></lucide-icon>
                  <span>Meu Perfil</span>
                </a>
                @if (!auth.broker()?.agencyId) {
                  <a
                    routerLink="/subscription"
                    routerLinkActive="bg-[#C9A24B]/15 text-[#C9A24B] font-semibold"
                    (click)="mobileMenuOpen.set(false)"
                    class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  >
                    <lucide-icon [img]="CreditCardIcon" [size]="18"></lucide-icon>
                    <span>Assinatura</span>
                  </a>
                }
                @if (portalUrl(); as url) {
                  <a
                    [href]="url"
                    target="_blank"
                    rel="noopener noreferrer"
                    (click)="mobileMenuOpen.set(false)"
                    class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  >
                    <lucide-icon [img]="ExternalLinkIcon" [size]="18"></lucide-icon>
                    <span>Ver Portal Público</span>
                  </a>
                }
              }
            </nav>

            <div class="p-3 border-t border-white/10 shrink-0">
              <button
                type="button"
                (click)="mobileMenuOpen.set(false); auth.logout()"
                class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
              >
                <lucide-icon [img]="LogOutIcon" [size]="18"></lucide-icon>
                <span>Sair da conta</span>
              </button>
            </div>
          </aside>
        </div>
      }

      <!-- Content Wrapper -->
      <div
        class="flex-1 min-w-0 flex flex-col transition-all duration-200"
        [class]="sidebarCollapsed() ? 'lg:pl-20' : 'lg:pl-64'"
      >
        <!-- Mobile / Tablet Top Header -->
        <header class="lg:hidden sticky top-0 z-30 h-14 bg-[#1B2230] text-white px-4 flex items-center justify-between shadow-sm">
          <div class="flex items-center gap-3">
            <button
              type="button"
              (click)="mobileMenuOpen.set(true)"
              class="p-2 -ml-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Abrir menu"
            >
              <lucide-icon [img]="MenuIcon" [size]="20"></lucide-icon>
            </button>
            <a [routerLink]="auth.isAdmin() ? '/admin/brokers' : '/dashboard'">
              <app-brand-logo theme="dark" size="sm" />
            </a>
          </div>
          @if (auth.broker(); as broker) {
            <span class="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[#C9A24B]/15 text-[#C9A24B]">
              {{ planLabel() }}
            </span>
          }
        </header>

        <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 sm:pb-8">
          <router-outlet />
        </main>
      </div>

      <!-- Mobile Bottom Navigation Bar -->
      <nav class="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#1B2230] border-t border-white/10 shadow-lg">
        @if (auth.isAdmin()) {
          <div class="grid grid-cols-2 h-16">
            <a
              routerLink="/admin/brokers"
              routerLinkActive="text-[#C9A24B]"
              class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
            >
              <lucide-icon [img]="ShieldIcon" [size]="18"></lucide-icon>
              <span>Admin</span>
            </a>
            <a
              routerLink="/profile"
              routerLinkActive="text-[#C9A24B]"
              class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
            >
              <lucide-icon [img]="UserIcon" [size]="18"></lucide-icon>
              <span>Conta</span>
            </a>
          </div>
        } @else {
          <div class="grid grid-cols-5 h-16">
            <a
              routerLink="/dashboard"
              routerLinkActive="text-[#C9A24B]"
              class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
            >
              <lucide-icon [img]="LayoutDashboardIcon" [size]="18"></lucide-icon>
              <span>Início</span>
            </a>
            <a
              routerLink="/properties"
              routerLinkActive="text-[#C9A24B]"
              class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
            >
              <lucide-icon [img]="Building2Icon" [size]="18"></lucide-icon>
              <span>Imóveis</span>
            </a>
            <a
              routerLink="/leads"
              routerLinkActive="text-[#C9A24B]"
              class="relative flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
            >
              <lucide-icon [img]="UsersIcon" [size]="18"></lucide-icon>
              <span>Clientes</span>
              @if (newLeadsCount() > 0) {
                <span class="absolute top-2 right-3 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-bold leading-none">
                  {{ newLeadsCount() }}
                </span>
              }
            </a>
            <a
              routerLink="/visits"
              routerLinkActive="text-[#C9A24B]"
              class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
            >
              <lucide-icon [img]="CalendarCheckIcon" [size]="18"></lucide-icon>
              <span>Visitas</span>
            </a>
            <a
              routerLink="/profile"
              routerLinkActive="text-[#C9A24B]"
              class="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-slate-300 transition-colors"
            >
              <lucide-icon [img]="UserIcon" [size]="18"></lucide-icon>
              <span>Perfil</span>
            </a>
          </div>
        }
      </nav>
    </div>
  `,
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly leadService = inject(LeadService);
  private readonly ui = inject(UiFeedbackService);

  readonly LayoutDashboardIcon = LayoutDashboard;
  readonly Building2Icon = Building2;
  readonly UsersIcon = Users;
  readonly CalendarCheckIcon = CalendarCheck;
  readonly FileTextIcon = FileText;
  readonly WalletIcon = Wallet;
  readonly UsersRoundIcon = UsersRound;
  readonly BarChart3Icon = BarChart3;
  readonly UserIcon = User;
  readonly CreditCardIcon = CreditCard;
  readonly ExternalLinkIcon = ExternalLink;
  readonly ShieldIcon = Shield;
  readonly LogOutIcon = LogOut;
  readonly ChevronRightIcon = ChevronRight;
  readonly MenuIcon = Menu;
  readonly XIcon = X;
  readonly PanelLeftCloseIcon = PanelLeftClose;
  readonly PanelLeftOpenIcon = PanelLeftOpen;

  readonly sidebarCollapsed = signal(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true');
  readonly mobileMenuOpen = signal(false);
  readonly newLeadsCount = signal(0);

  readonly initials = computed(() => {
    const name = this.auth.broker()?.name?.trim() || 'KZ';
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  });

  readonly planLabel = computed(() => {
    const broker = this.auth.broker();
    if (!broker) return '';
    if (broker.role === 'ADMIN') return 'Admin';
    if (broker.agencyId) return 'Equipe';
    switch (broker.plan) {
      case 'ENTERPRISE':
        return 'Imobiliária';
      case 'PRO':
        return 'Profissional';
      default:
        return 'Essencial';
    }
  });

  readonly portalUrl = computed(() => {
    const broker = this.auth.broker();
    if (!broker || broker.role === 'ADMIN') return null;
    const target = broker.agencyId || broker.slug || broker.id;
    return `/corretor/${target}`;
  });

  private knownLeadIds = new Set<string>();
  private initialized = false;
  private pollTimer?: ReturnType<typeof setInterval>;

  toggleSidebar(): void {
    const next = !this.sidebarCollapsed();
    this.sidebarCollapsed.set(next);
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
  }

  ngOnInit(): void {
    if (!this.auth.isAdmin()) {
      this.checkLeads();
      this.pollTimer = setInterval(() => this.checkLeads(), 15000);
    }
  }

  ngOnDestroy(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
  }

  private checkLeads(): void {
    if (!this.auth.isAuthenticated()) return;
    this.leadService.list().subscribe({
      next: (leads) => {
        this.newLeadsCount.set(leads.filter((l) => l.stage === 'NEW').length);

        if (this.initialized) {
          for (const lead of leads) {
            if (!this.knownLeadIds.has(lead.id) && lead.source === 'PUBLIC_PORTAL') {
              const ref = lead.propertyCode ? ` (${lead.propertyCode})` : '';
              this.ui.info(`Novo interesse recebido: ${lead.name}${ref}!`);
            }
          }
        }
        this.knownLeadIds = new Set(leads.map((l) => l.id));
        this.initialized = true;
      },
    });
  }
}
