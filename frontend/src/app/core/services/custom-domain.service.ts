import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DomainAvailabilityResponse {
  normalizedDomain: string;
  rootDomain: string;
  status: 'AVAILABLE' | 'REGISTERED' | 'IN_USE_PLATFORM' | 'EXTERNAL' | 'INVALID' | 'UNKNOWN';
  message: string;
  registroBrUrl: string | null;
  cnameTarget: string;
}

export interface DomainVerifyResponse {
  domain: string;
  verified: boolean;
  cnameTarget: string;
  foundRecords: string[];
  message: string;
}

@Injectable({ providedIn: 'root' })
export class CustomDomainService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/domain`;

  checkAvailability(domain: string): Observable<DomainAvailabilityResponse> {
    const params = new HttpParams().set('domain', domain);
    return this.http.get<DomainAvailabilityResponse>(`${this.apiUrl}/check-availability`, { params });
  }

  verifyDns(): Observable<DomainVerifyResponse> {
    return this.http.post<DomainVerifyResponse>(`${this.apiUrl}/verify`, {});
  }
}
