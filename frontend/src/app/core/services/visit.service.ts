import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Visit, VisitRequest, VisitStatus } from '../models/visit.models';

@Injectable({ providedIn: 'root' })
export class VisitService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/visits`;

  list(): Observable<Visit[]> {
    return this.http.get<Visit[]>(this.apiUrl);
  }

  create(request: VisitRequest): Observable<Visit> {
    return this.http.post<Visit>(this.apiUrl, request);
  }

  updateStatus(id: string, status: VisitStatus): Observable<Visit> {
    return this.http.patch<Visit>(`${this.apiUrl}/${id}/status`, { status });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
