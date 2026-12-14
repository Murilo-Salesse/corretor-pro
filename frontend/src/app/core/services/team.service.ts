import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  creci: string | null;
  active: boolean;
  mustChangePassword: boolean;
  defaultCommissionRate?: number | null;
  propertiesCount: number;
  leadsCount: number;
  dealsCount: number;
  totalCommission: number;
  createdAt: string;
}

export interface CreateTeamMemberRequest {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
  creci?: string | null;
  defaultCommissionRate?: number | null;
}

@Injectable({ providedIn: 'root' })
export class TeamService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/team`;

  list(): Observable<TeamMember[]> {
    return this.http.get<TeamMember[]>(this.baseUrl);
  }

  create(payload: CreateTeamMemberRequest): Observable<TeamMember> {
    return this.http.post<TeamMember>(this.baseUrl, payload);
  }

  updateStatus(id: string, active: boolean): Observable<TeamMember> {
    return this.http.patch<TeamMember>(`${this.baseUrl}/${id}/status`, { active });
  }

  resetPassword(id: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/reset-password`, { newPassword });
  }
}
