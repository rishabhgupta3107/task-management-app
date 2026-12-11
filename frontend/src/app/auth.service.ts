import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable } from 'rxjs';
import { environment } from '../environments/environment';

export type AuthMethod = 'google' | 'apple' | 'username';

export interface RegisterPayload {
  username: string;
  password: string;
  fullName?: string;
  email?: string;
  dob?: string;
  avatarUrl?: string;
  managerUsername?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}/api/auth`;
  private readonly tokenKey = 'token';
  private readonly lastMethodKey = 'helm-last-auth';

  constructor(private http: HttpClient, private router: Router) {}

  login(username: string, password: string): Observable<void> {
    return this.http
      .post<{ jwt: string }>(`${this.baseUrl}/login`, { username, password })
      .pipe(map((response) => localStorage.setItem(this.tokenKey, response.jwt)));
  }

  /** The sign-in method used last on this device, for the "Last used" badge. */
  lastMethod(): AuthMethod | null {
    const v = localStorage.getItem(this.lastMethodKey);
    return v === 'google' || v === 'apple' || v === 'username' ? v : null;
  }

  rememberMethod(method: AuthMethod): void {
    localStorage.setItem(this.lastMethodKey, method);
  }

  /**
   * Starts an OAuth sign-in by leaving for the provider's start URL.
   * Returns false when the provider isn't configured for this deployment.
   */
  oauthStart(provider: 'google' | 'apple'): boolean {
    const url = environment.oauth?.[provider];
    if (!url) {
      return false;
    }
    this.rememberMethod(provider);
    window.location.href = `${environment.apiUrl}${url}`;
    return true;
  }

  register(payload: RegisterPayload): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/register`, payload);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    return !!token && !this.isTokenExpired(token);
  }

  /** Decodes the JWT payload and checks the `exp` claim without any extra dependency. */
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (!payload.exp) {
        return false;
      }
      return payload.exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }
}
