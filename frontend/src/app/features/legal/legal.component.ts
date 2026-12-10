import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BrandLogoComponent } from '../../shared/components/brand-logo/brand-logo.component';

@Component({
  selector: 'app-legal',
  standalone: true,
  imports: [RouterLink, BrandLogoComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-800">
      <header class="bg-[#1B2430] text-white shadow-sm">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a routerLink="/login"><app-brand-logo theme="dark" size="sm" /></a>
          <a routerLink="/login" class="text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white">
            ← Voltar
          </a>
        </div>
      </header>

      <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        <article class="bg-white border border-slate-200 border-t-4 border-t-[#CFA041] rounded-sm p-6 sm:p-10 shadow-xs space-y-6">
          @if (mode() === 'privacy') {
            <h1 class="text-2xl sm:text-3xl font-semibold text-[#1B2430]">Política de Privacidade (LGPD)</h1>
            <p class="text-xs text-slate-400">Última atualização: Dezembro de 2026</p>

            <div class="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                A <strong>Kaza</strong> respeita a privacidade de corretores e clientes finais em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
              </p>
              <h2 class="text-base font-semibold text-[#1B2430]">1. Dados coletados</h2>
              <p>
                Para corretores cadastrados: nome, e-mail, telefone, CRECI e informações de imóveis inseridas na plataforma. Para visitantes que preenchem formulários de interesse: nome, telefone/WhatsApp, e-mail (opcional) e mensagem enviada.
              </p>
              <h2 class="text-base font-semibold text-[#1B2430]">2. Finalidade do uso</h2>
              <p>
                Os dados enviados nos formulários públicos são encaminhados exclusivamente ao corretor responsável pelo imóvel para viabilizar o atendimento e agendamento de visitas. Não vendemos nem compartilhamos dados com terceiros.
              </p>
              <h2 class="text-base font-semibold text-[#1B2430]">3. Isolamento e segurança</h2>
              <p>
                Cada corretor possui ambiente isolado (multi-tenant). Senhas são armazenadas com hash seguro (BCrypt) e todas as comunicações autenticadas utilizam tokens assinados.
              </p>
              <h2 class="text-base font-semibold text-[#1B2430]">4. Seus direitos</h2>
              <p>
                Você pode solicitar a correção ou exclusão dos seus dados a qualquer momento pelo e-mail <strong>contato&#64;kaza.app.br</strong>.
              </p>
            </div>
          } @else {
            <h1 class="text-2xl sm:text-3xl font-semibold text-[#1B2430]">Termos de Uso</h1>
            <p class="text-xs text-slate-400">Última atualização: Dezembro de 2026</p>

            <div class="space-y-4 text-sm text-slate-600 leading-relaxed">
              <p>
                Ao acessar ou utilizar a plataforma <strong>Kaza</strong>, você concorda com os termos abaixo.
              </p>
              <h2 class="text-base font-semibold text-[#1B2430]">1. Sobre o serviço</h2>
              <p>
                A Kaza oferece software como serviço (SaaS) para gestão de imóveis, funil de leads, agenda de visitas e portal público para corretores e imobiliárias.
              </p>
              <h2 class="text-base font-semibold text-[#1B2430]">2. Responsabilidade sobre anúncios</h2>
              <p>
                O corretor é integralmente responsável pela veracidade das informações, valores, disponibilidade e direitos de uso das fotos publicadas em seu portal.
              </p>
              <h2 class="text-base font-semibold text-[#1B2430]">3. Planos e cancelamento</h2>
              <p>
                Os recursos disponíveis variam conforme o plano contratado (Essencial, Profissional ou Imobiliária). A assinatura pode ser ajustada ou cancelada a qualquer momento junto à administração.
              </p>
            </div>
          }
        </article>
      </main>
    </div>
  `,
})
export class LegalComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly mode = signal<'terms' | 'privacy'>('privacy');

  ngOnInit(): void {
    const path = this.route.snapshot.routeConfig?.path;
    this.mode.set(path === 'termos' ? 'terms' : 'privacy');
  }
}
