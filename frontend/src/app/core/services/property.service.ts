import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ImportSummaryResponse,
  NearbyCategoryGroup,
  PageResponse,
  PropertyDetail,
  PropertyPhoto,
  PropertyPurpose,
  PropertyRequest,
  PropertyStatus,
  PropertySummary,
  PropertyType,
  PublicPortal,
  PublicProperty,
} from '../models/property.models';

export interface PropertyFilters {
  search?: string;
  purpose?: PropertyPurpose | '';
  type?: PropertyType | '';
  status?: PropertyStatus | '';
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class PropertyService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/properties`;
  private readonly publicUrl = `${environment.apiUrl}/public/properties`;
  private readonly publicPortalUrl = `${environment.apiUrl}/public/brokers`;

  list(filters: PropertyFilters = {}): Observable<PageResponse<PropertySummary>> {
    let params = new HttpParams();
    if (filters.search?.trim()) params = params.set('search', filters.search.trim());
    if (filters.purpose) params = params.set('purpose', filters.purpose);
    if (filters.type) params = params.set('type', filters.type);
    if (filters.status) params = params.set('status', filters.status);
    if (filters.page !== undefined) params = params.set('page', filters.page);
    if (filters.size !== undefined) params = params.set('size', filters.size);

    return this.http.get<PageResponse<PropertySummary>>(this.apiUrl, { params });
  }

  getById(id: string): Observable<PropertyDetail> {
    return this.http.get<PropertyDetail>(`${this.apiUrl}/${id}`);
  }

  getPublicById(id: string): Observable<PublicProperty> {
    return this.http.get<PublicProperty>(`${this.publicUrl}/${id}`);
  }

  getPublicNearby(id: string): Observable<NearbyCategoryGroup[]> {
    return this.http.get<NearbyCategoryGroup[]>(`${this.publicUrl}/${id}/nearby`);
  }

  getPublicPortal(brokerId: string, filters: Pick<PropertyFilters, 'search' | 'purpose' | 'type' | 'page' | 'size'> = {}): Observable<PublicPortal> {
    let params = new HttpParams();
    if (filters.search?.trim()) params = params.set('search', filters.search.trim());
    if (filters.purpose) params = params.set('purpose', filters.purpose);
    if (filters.type) params = params.set('type', filters.type);
    if (filters.page !== undefined) params = params.set('page', filters.page);
    if (filters.size !== undefined) params = params.set('size', filters.size);
    return this.http.get<PublicPortal>(`${this.publicPortalUrl}/${brokerId}/properties`, { params });
  }

  create(request: PropertyRequest): Observable<PropertyDetail> {
    return this.http.post<PropertyDetail>(this.apiUrl, request);
  }

  update(id: string, request: PropertyRequest): Observable<PropertyDetail> {
    return this.http.put<PropertyDetail>(`${this.apiUrl}/${id}`, request);
  }

  updateStatus(id: string, status: PropertyStatus): Observable<PropertyDetail> {
    return this.http.patch<PropertyDetail>(`${this.apiUrl}/${id}/status`, { status });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  addPhoto(propertyId: string, url: string, caption?: string): Observable<PropertyPhoto> {
    return this.http.post<PropertyPhoto>(`${this.apiUrl}/${propertyId}/photos`, { url, caption });
  }

  setCoverPhoto(propertyId: string, photoId: string): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${propertyId}/photos/${photoId}/cover`, {});
  }

  removePhoto(propertyId: string, photoId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${propertyId}/photos/${photoId}`);
  }

  generateDescription(payload: Partial<PropertyRequest>): Observable<{ description: string }> {
    return this.http.post<{ description: string }>(`${this.apiUrl}/generate-description`, payload);
  }

  importFile(file: File): Observable<ImportSummaryResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ImportSummaryResponse>(`${this.apiUrl}/import`, formData);
  }
}
