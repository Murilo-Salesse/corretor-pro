import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BrokerPlan } from '../models/auth.models';

export type SubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'OVERDUE' | 'CANCELLED';

export interface SubscriptionInfo {
  plan: BrokerPlan;
  status: SubscriptionStatus;
  monthlyPrice: number;
  cpfCnpj: string | null;
  nextDueDate: string | null;
  overdueSince: string | null;
  paymentLink: string | null;
  daysUntilDue: number;
  trialDays: number;
  overdueGraceDays: number;
  asaasConfigured: boolean;
}

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/subscription`;

  getMe(): Observable<SubscriptionInfo> {
    return this.http.get<SubscriptionInfo>(`${this.baseUrl}/me`);
  }

  checkout(plan: BrokerPlan, cpfCnpj: string, billingType = 'UNDEFINED'): Observable<SubscriptionInfo> {
    return this.http.post<SubscriptionInfo>(`${this.baseUrl}/checkout`, {
      plan,
      cpfCnpj,
      billingType,
    });
  }

  cancel(): Observable<SubscriptionInfo> {
    return this.http.post<SubscriptionInfo>(`${this.baseUrl}/cancel`, {});
  }
}
