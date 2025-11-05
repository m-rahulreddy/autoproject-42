import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

export type UserRole = 'creator' | 'approver';
export interface AuthUser { id: string; username: string; email: string; role: UserRole; }
export interface AuthResponse { token: string; user: AuthUser; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private tokenKey = 'jwt_token';
  private userKey = 'auth_user';

  constructor(private http: HttpClient, private router: Router) {}

  signup(data: { username: string; email: string; password: string; role: UserRole }) {
    return this.http.post<AuthResponse>('/api/auth/signup', data);
  }

  login(data: { email: string; password: string }) {
    return this.http.post<AuthResponse>('/api/auth/login', data);
  }

  me() {
    return this.http.get<{ user: AuthUser }>('/api/auth/me');
  }

  saveSession(res: AuthResponse) {
    localStorage.setItem(this.tokenKey, res.token);
    localStorage.setItem(this.userKey, JSON.stringify(res.user));
  }

  clearSession() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
  }

  get token(): string | null { return localStorage.getItem(this.tokenKey); }
  get user(): AuthUser | null {
    const raw = localStorage.getItem(this.userKey);
    return raw ? JSON.parse(raw) as AuthUser : null;
  }
  get role(): UserRole | null { return this.user?.role ?? null; }
  get isAuthenticated(): boolean { return !!this.token; }

  logout() {
    this.clearSession();
    this.router.navigate(['/auth']);
  }
}
