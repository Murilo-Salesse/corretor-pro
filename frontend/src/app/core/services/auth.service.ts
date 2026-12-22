import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { clearApiCache } from '../interceptors/cache.interceptor';
import { AuthResponse, Broker, ChangePasswordRequest, LoginRequest, RegisterRequest, UpdateProfileRequest } from '../models/auth.models';

const TOKEN_KEY = 'corretorpro_token';
const BROKER_KEY = 'corretorpro_broker';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly _broker = signal<Broker | null>(this.readStoredBroker());

  readonly token = this._token.asReadonly();
  readonly broker = this._broker.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token());
  readonly isAdmin = computed(() => this._broker()?.role === 'ADMIN');
  readonly mustChangePassword = computed(() => this._broker()?.mustChangePassword ?? false);

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap((response) => {
        localStorage.setItem(TOKEN_KEY, response.accessToken);
        localStorage.setItem(BROKER_KEY, JSON.stringify(response.broker));
        this._token.set(response.accessToken);
        this._broker.set(response.broker);
      }),
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap((response) => {
        localStorage.setItem(TOKEN_KEY, response.accessToken);
        localStorage.setItem(BROKER_KEY, JSON.stringify(response.broker));
        this._token.set(response.accessToken);
        this._broker.set(response.broker);
      }),
    );
  }

  changePassword(request: ChangePasswordRequest): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/change-password`, request).pipe(
      tap(() => {
        const current = this._broker();
        if (current) {
          const updated: Broker = { ...current, mustChangePassword: false };
          localStorage.setItem(BROKER_KEY, JSON.stringify(updated));
          this._broker.set(updated);
        }
      }),
    );
  }

  forgotPassword(email: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(token: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/reset-password`, { token, newPassword });
  }

  refreshMe(): Observable<Broker> {
    return this.http.get<Broker>(`${this.apiUrl}/me`).pipe(
      tap((broker) => {
        localStorage.setItem(BROKER_KEY, JSON.stringify(broker));
        this._broker.set(broker);
      }),
    );
  }

  updateProfile(request: UpdateProfileRequest): Observable<Broker> {
    return this.http.put<Broker>(`${this.apiUrl}/profile`, request).pipe(
      tap((broker) => {
        localStorage.setItem(BROKER_KEY, JSON.stringify(broker));
        this._broker.set(broker);
      }),
    );
  }

  logout(): void {
    clearApiCache();
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(BROKER_KEY);
    this._token.set(null);
    this._broker.set(null);
    this.router.navigate(['/login']);
  }

  private readStoredBroker(): Broker | null {
    const raw = localStorage.getItem(BROKER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Broker;
    } catch {
      return null;
    }
  }
}
