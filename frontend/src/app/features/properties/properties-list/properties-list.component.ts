import { Component, inject } from '@angular/core';
import { ZardCardImports } from '@/shared/components/card';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-properties-list',
  standalone: true,
  imports: [...ZardCardImports],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">Imóveis</h1>
        <p class="text-muted-foreground text-sm">
          Bem-vindo, {{ auth.broker()?.name }}. Em seguida vamos conectar aqui a listagem, filtros e cadastro de imóveis.
        </p>
      </div>

      <z-card>
        <z-card-header>
          <z-card-title>Autenticação integrada</z-card-title>
          <z-card-description>
            Login, token JWT e troca obrigatória de senha já estão funcionando com o backend Spring Boot.
          </z-card-description>
        </z-card-header>
      </z-card>
    </div>
  `,
})
export class PropertiesListComponent {
  readonly auth = inject(AuthService);
}
