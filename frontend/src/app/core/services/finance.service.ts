import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardData, Deal, DealRequest, DealStatus, FinanceSummary } from '../models/finance.models';

@Injectable({ providedIn: 'root' })
export class FinanceService {
  private readonly http = inject(HttpClient);
  private readonly dealsUrl = `${environment.apiUrl}/deals`;
  private readonly dashboardUrl = `${environment.apiUrl}/dashboard`;

  getSummary(): Observable<FinanceSummary> {
    return this.http.get<FinanceSummary>(`${this.dealsUrl}/summary`);
  }

  createDeal(payload: DealRequest): Observable<Deal> {
    return this.http.post<Deal>(this.dealsUrl, payload);
  }

  updateStatus(id: string, status: DealStatus): Observable<Deal> {
    return this.http.patch<Deal>(`${this.dealsUrl}/${id}/status`, { status });
  }

  deleteDeal(id: string): Observable<void> {
    return this.http.delete<void>(`${this.dealsUrl}/${id}`);
  }

  updateGoal(monthlyGoal: number | null): Observable<void> {
    return this.http.patch<void>(`${this.dealsUrl}/goal`, { monthlyGoal });
  }

  getDashboard(): Observable<DashboardData> {
    return this.http.get<DashboardData>(this.dashboardUrl);
  }
}
