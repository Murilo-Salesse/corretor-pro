import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type ProposalStatus = 'PENDING' | 'ACCEPTED' | 'COUNTERED' | 'REJECTED';
export type KeyStatus = 'AVAILABLE' | 'CHECKED_OUT';

export interface PropertyProposal {
  id: string;
  propertyId: string;
  propertyCode: string;
  propertyTitle: string;
  buyerName: string;
  buyerPhone: string | null;
  proposedValue: number;
  paymentMethod: string | null;
  status: ProposalStatus;
  validUntil: string | null;
  notes: string | null;
  createdAt: string;
}

export interface PropertyKeyItem {
  id: string;
  propertyId: string;
  propertyCode: string;
  propertyTitle: string;
  code: string;
  location: string | null;
  status: KeyStatus;
  holderName: string | null;
  holderPhone: string | null;
  checkedOutAt: string | null;
  expectedReturnAt: string | null;
  notes: string | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class OperationsService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  listProposals(): Observable<PropertyProposal[]> {
    return this.http.get<PropertyProposal[]>(`${this.base}/proposals`);
  }

  createProposal(payload: {
    propertyId: string;
    buyerName: string;
    buyerPhone?: string | null;
    proposedValue: number;
    paymentMethod?: string | null;
    validUntil?: string | null;
    notes?: string | null;
  }): Observable<PropertyProposal> {
    return this.http.post<PropertyProposal>(`${this.base}/proposals`, payload);
  }

  updateProposalStatus(
    id: string,
    status: ProposalStatus,
    details?: { proposedValue?: number | null; notes?: string | null },
  ): Observable<PropertyProposal> {
    return this.http.patch<PropertyProposal>(`${this.base}/proposals/${id}/status`, {
      status,
      proposedValue: details?.proposedValue ?? null,
      notes: details?.notes ?? null,
    });
  }

  deleteProposal(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/proposals/${id}`);
  }

  listKeys(): Observable<PropertyKeyItem[]> {
    return this.http.get<PropertyKeyItem[]>(`${this.base}/keys`);
  }

  createKey(payload: {
    propertyId: string;
    code: string;
    location?: string | null;
    notes?: string | null;
  }): Observable<PropertyKeyItem> {
    return this.http.post<PropertyKeyItem>(`${this.base}/keys`, payload);
  }

  checkoutKey(
    id: string,
    payload: { holderName: string; holderPhone?: string | null; expectedReturnAt?: string | null; notes?: string | null },
  ): Observable<PropertyKeyItem> {
    return this.http.post<PropertyKeyItem>(`${this.base}/keys/${id}/checkout`, payload);
  }

  returnKey(id: string): Observable<PropertyKeyItem> {
    return this.http.post<PropertyKeyItem>(`${this.base}/keys/${id}/return`, {});
  }

  deleteKey(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/keys/${id}`);
  }
}
