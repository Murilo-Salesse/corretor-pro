import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PropertyPurpose, PropertyStatus, PropertyType } from '../models/property.models';

export interface FunnelStageCount {
  stage: string;
  label: string;
  count: number;
}

export interface ReminderItem {
  type: 'VISIT_TODAY' | 'STALE_LEADS' | string;
  title: string;
  detail: string;
  route: string;
}

export interface PropertyMetricItem {
  id: string;
  code: string;
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  salePrice: number | null;
  rentPrice: number | null;
  neighborhood: string | null;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  coverPhotoUrl: string | null;
  viewsCount: number;
  leadsCount: number;
}

export interface BrokerMetricsResponse {
  totalProperties: number;
  availableProperties: number;
  reservedProperties: number;
  closedProperties: number;
  totalViews: number;
  totalLeads: number;
  wonLeads: number;
  totalVisits: number;
  completedVisits: number;
  reminders: ReminderItem[];
  funnel: FunnelStageCount[];
  properties: PropertyMetricItem[];
}

@Injectable({ providedIn: 'root' })
export class MetricsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/metrics`;

  getMetrics(): Observable<BrokerMetricsResponse> {
    return this.http.get<BrokerMetricsResponse>(this.apiUrl);
  }
}
