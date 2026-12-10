import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Broker, BrokerPlan, CreateBrokerRequest } from '../models/auth.models';
import { PageResponse } from '../models/property.models';

@Injectable({ providedIn: 'root' })
export class AdminBrokerService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/admin/brokers`;

  list(): Observable<PageResponse<Broker>> {
    return this.http.get<PageResponse<Broker>>(`${this.apiUrl}?size=100`);
  }

  create(request: CreateBrokerRequest): Observable<Broker> {
    return this.http.post<Broker>(this.apiUrl, request);
  }

  updateStatus(id: string, active: boolean): Observable<Broker> {
    return this.http.patch<Broker>(`${this.apiUrl}/${id}/status`, { active });
  }

  updatePlan(id: string, plan: BrokerPlan): Observable<Broker> {
    return this.http.patch<Broker>(`${this.apiUrl}/${id}/plan`, { plan });
  }

  resetPassword(id: string, newPassword: string): Observable<Broker> {
    return this.http.post<Broker>(`${this.apiUrl}/${id}/reset-password`, { newPassword });
  }
}
