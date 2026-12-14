import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Lead, LeadInteraction, LeadInteractionType, LeadRequest, LeadStage, PublicLeadRequest } from '../models/lead.models';

@Injectable({ providedIn: 'root' })
export class LeadService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/leads`;
  private readonly publicUrl = `${environment.apiUrl}/public/properties`;
  private readonly publicBrokersUrl = `${environment.apiUrl}/public/brokers`;

  list(): Observable<Lead[]> {
    return this.http.get<Lead[]>(this.apiUrl);
  }

  create(request: LeadRequest): Observable<Lead> {
    return this.http.post<Lead>(this.apiUrl, request);
  }

  update(id: string, request: LeadRequest): Observable<Lead> {
    return this.http.put<Lead>(`${this.apiUrl}/${id}`, request);
  }

  capturePublic(propertyId: string, request: PublicLeadRequest): Observable<Lead> {
    return this.http.post<Lead>(`${this.publicUrl}/${propertyId}/leads`, request);
  }

  capturePublicPortal(brokerKey: string, request: PublicLeadRequest): Observable<Lead> {
    return this.http.post<Lead>(`${this.publicBrokersUrl}/${brokerKey}/leads`, request);
  }

  updateStage(id: string, stage: LeadStage): Observable<Lead> {
    return this.http.patch<Lead>(`${this.apiUrl}/${id}/stage`, { stage });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  listInteractions(leadId: string): Observable<LeadInteraction[]> {
    return this.http.get<LeadInteraction[]>(`${this.apiUrl}/${leadId}/interactions`);
  }

  addInteraction(leadId: string, type: LeadInteractionType, content: string): Observable<LeadInteraction> {
    return this.http.post<LeadInteraction>(`${this.apiUrl}/${leadId}/interactions`, { type, content });
  }

  deleteInteraction(leadId: string, interactionId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${leadId}/interactions/${interactionId}`);
  }
}
