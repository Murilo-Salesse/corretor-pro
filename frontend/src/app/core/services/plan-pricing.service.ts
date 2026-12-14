import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BrokerPlan } from '../models/auth.models';

export interface PlanPricingItem {
  planKey: BrokerPlan;
  displayName: string;
  monthlyPrice: number;
  yearlyPrice: number;
  customQuote: boolean;
}

export interface UpdatePlanPricingRequest {
  planKey: BrokerPlan;
  monthlyPrice: number;
  yearlyPrice: number;
  customQuote: boolean;
}

@Injectable({ providedIn: 'root' })
export class PlanPricingService {
  private readonly http = inject(HttpClient);
  private readonly publicUrl = `${environment.apiUrl}/public/plans`;
  private readonly adminUrl = `${environment.apiUrl}/admin/plans`;

  listPublic(): Observable<PlanPricingItem[]> {
    return this.http.get<PlanPricingItem[]>(this.publicUrl);
  }

  updateAdmin(items: UpdatePlanPricingRequest[]): Observable<PlanPricingItem[]> {
    return this.http.put<PlanPricingItem[]>(this.adminUrl, items);
  }
}
