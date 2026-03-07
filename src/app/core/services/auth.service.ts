// src/app/core/services/auth.service.ts

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  studentId: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user: StudentResponse;
}

export interface StudentResponse {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  studentId: string;
  roles?: any; // Accepter tous les formats de rôles
  enabled?: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly api = environment.apiUrl;

  private currentUserSubject = new BehaviorSubject<StudentResponse | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.loadStoredUser();
  }

  /**
   * ========== NORMALISATION DES RÔLES ==========
   * Convertit tous les formats de rôles en tableau de strings
   * Gère: [{"ROLE_HR"}], ["ROLE_HR"], "ROLE_HR", etc.
   */
  private normalizeRoles(roles: any): string[] {
    if (!roles) return [];

    console.log('🎯 Normalisation des rôles (entrée):', roles);

    let result: string[] = [];

    // CAS 1: Tableau
    if (Array.isArray(roles)) {
      roles.forEach(item => {
        if (typeof item === 'string') {
          result.push(item);
        } else if (typeof item === 'object' && item !== null) {
          // Cas: [{"ROLE_HR": "HR_MANAGER"}, {"ROLE_STUDENT": "STUDENT"}]
          // Cas: [{"ROLE_HR"}]
          const keys = Object.keys(item);
          if (keys.length > 0) {
            // Prendre la clé qui commence par ROLE_
            const roleKey = keys.find(k => k.startsWith('ROLE_')) || keys[0];
            result.push(roleKey);
          }
        }
      });
    }
    // CAS 2: Objet simple
    else if (typeof roles === 'object' && roles !== null) {
      // Cas: {"ROLE_HR": "HR_MANAGER", "ROLE_STUDENT": "STUDENT"}
      const keys = Object.keys(roles);
      result = keys.filter(k => k.startsWith('ROLE_'));
    }
    // CAS 3: String
    else if (typeof roles === 'string') {
      // Cas: "ROLE_HR,ROLE_STUDENT"
      if (roles.includes(',')) {
        result = roles.split(',').map(r => r.trim());
      } else {
        result = [roles];
      }
    }

    // Nettoyer et filtrer
    result = result
      .map(r => r.trim())
      .filter(r => r.length > 0);

    console.log('✅ Rôles normalisés (sortie):', result);
    return result;
  }

  /**
   * ========== VÉRIFICATION DES RÔLES ==========
   */
  hasRole(role: string): boolean {
    const user = this.getStoredUser();
    if (!user || !user.roles) return false;

    const roles = this.normalizeRoles(user.roles);

    // Nettoyer le rôle recherché
    const cleanSearchRole = role.replace('ROLE_', '');

    return roles.some(r => {
      const cleanR = r.replace('ROLE_', '');
      return cleanR === cleanSearchRole || r === role;
    });
  }

  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  getUserRoles(): string[] {
    const user = this.getStoredUser();
    if (!user) return [];
    return this.normalizeRoles(user.roles);
  }

  /**
   * ========== VÉRIFICATIONS SPÉCIFIQUES ==========
   */
  isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN') || this.hasRole('ADMIN');
  }

  isPresident(): boolean {
    return this.hasRole('ROLE_PRESIDENT') || this.hasRole('PRESIDENT');
  }

  isHRManager(): boolean {
    return this.hasRole('ROLE_HR') ||
      this.hasRole('ROLE_HR_MANAGER') ||
      this.hasRole('HR') ||
      this.hasRole('HR_MANAGER');
  }

  isFinanceManager(): boolean {
    return this.hasRole('ROLE_FINANCE') ||
      this.hasRole('ROLE_FINANCE_MANAGER') ||
      this.hasRole('FINANCE') ||
      this.hasRole('FINANCE_MANAGER');
  }

  isMediaManager(): boolean {
    return this.hasRole('ROLE_MEDIA') ||
      this.hasRole('ROLE_MEDIA_MANAGER') ||
      this.hasRole('MEDIA') ||
      this.hasRole('MEDIA_MANAGER');
  }

  isLogisticsManager(): boolean {
    return this.hasRole('ROLE_LOGISTICS') ||
      this.hasRole('ROLE_LOGISTICS_MANAGER') ||
      this.hasRole('LOGISTICS') ||
      this.hasRole('LOGISTICS_MANAGER');
  }

  isBoardMember(): boolean {
    const boardRoles = [
      'PRESIDENT', 'ROLE_PRESIDENT',
      'VICE_PRESIDENT', 'ROLE_VICE_PRESIDENT',
      'HR', 'HR_MANAGER', 'ROLE_HR', 'ROLE_HR_MANAGER',
      'FINANCE', 'FINANCE_MANAGER', 'ROLE_FINANCE', 'ROLE_FINANCE_MANAGER',
      'MEDIA', 'MEDIA_MANAGER', 'ROLE_MEDIA', 'ROLE_MEDIA_MANAGER',
      'LOGISTICS', 'LOGISTICS_MANAGER', 'ROLE_LOGISTICS', 'ROLE_LOGISTICS_MANAGER',
      'SECRETARY', 'ROLE_SECRETARY',
      'TREASURER', 'ROLE_TREASURER',
      'EVENTS_MANAGER', 'ROLE_EVENTS_MANAGER',
      'COMMUNICATION_MANAGER', 'ROLE_COMMUNICATION_MANAGER',
      'SPONSORING_MANAGER', 'ROLE_SPONSORING_MANAGER'
    ];

    return this.hasAnyRole(boardRoles);
  }

  isStudent(): boolean {
    return this.hasRole('ROLE_STUDENT') || this.hasRole('STUDENT');
  }

  /**
   * ========== REDIRECTION SELON LE RÔLE ==========
   */
  redirectToDashboard(user: StudentResponse): void {
    // Normaliser les rôles d'abord
    const roles = this.normalizeRoles(user.roles);
    user.roles = roles;

    console.log('🚦 Redirection - Rôles:', roles);

    if (this.isAdmin()) {
      console.log('➡️ Redirection vers dashboard admin');
      this.router.navigate(['/dashboard/admin']);
    } else if (this.isPresident()) {
      console.log('➡️ Redirection vers dashboard président');
      this.router.navigate(['/dashboard/president']);
    } else if (this.isHRManager()) {
      console.log('➡️ Redirection vers dashboard RH');
      this.router.navigate(['/dashboard/hr']);
    } else if (this.isFinanceManager()) {
      console.log('➡️ Redirection vers dashboard finance');
      this.router.navigate(['/dashboard/finance']);
    } else if (this.isMediaManager()) {
      console.log('➡️ Redirection vers dashboard média');
      this.router.navigate(['/dashboard/media']);
    } else if (this.isLogisticsManager()) {
      console.log('➡️ Redirection vers dashboard logistique');
      this.router.navigate(['/dashboard/logistics']);
    } else {
      console.log('➡️ Redirection vers dashboard étudiant');
      this.router.navigate(['/dashboard/student']);
    }
  }

  /**
   * ========== AUTHENTIFICATION ==========
   */
  login(req: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.api}/auth/login`, req).pipe(
      tap((res) => {
        console.log('📦 Réponse login brute:', res);

        // NORMALISATION CRITIQUE DES RÔLES
        if (res.user) {
          const normalizedRoles = this.normalizeRoles(res.user.roles);
          res.user.roles = normalizedRoles;
          console.log('✅ Rôles normalisés après login:', normalizedRoles);
        }

        this.storeTokens(res);
        this.currentUserSubject.next(res.user);

        // Rediriger vers le dashboard approprié
        this.redirectToDashboard(res.user);
      })
    );
  }

  register(req: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.api}/auth/register`, req).pipe(
      tap((res) => {
        if (res.user) {
          res.user.roles = this.normalizeRoles(res.user.roles);
        }
        this.storeTokens(res);
        this.currentUserSubject.next(res.user);
      })
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refresh = localStorage.getItem('refreshToken');
    if (!refresh) throw new Error('No refresh token');
    return this.http
      .post<AuthResponse>(`${this.api}/auth/refresh`, { refreshToken: refresh })
      .pipe(tap((res) => {
        if (res.user) {
          res.user.roles = this.normalizeRoles(res.user.roles);
        }
        this.storeTokens(res);
      }));
  }

  getCurrentUser(): Observable<StudentResponse> {
    return this.http.get<StudentResponse>(`${this.api}/auth/me`).pipe(
      tap(user => {
        // Normaliser les rôles
        if (user) {
          user.roles = this.normalizeRoles(user.roles);
          console.log('👤 Utilisateur rechargé:', user.email, 'Rôles:', user.roles);
        }
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }

  getCurrentUserId(): number | null {
    const user = this.getStoredUser();
    return user?.id || null;
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
    console.log('👋 Déconnexion réussie');
  }

  get accessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  isLoggedIn(): boolean {
    return !!this.accessToken && !!this.getStoredUser();
  }

  getCurrentUserData(): StudentResponse | null {
    return this.getStoredUser();
  }

  updateUserData(userData: Partial<StudentResponse>): void {
    const currentUser = this.getStoredUser();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userData };
      if (updatedUser.roles) {
        updatedUser.roles = this.normalizeRoles(updatedUser.roles);
      }
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      this.currentUserSubject.next(updatedUser);
    }
  }

  /**
   * ========== GESTION DU STOCKAGE ==========
   */
  private loadStoredUser(): void {
    const user = this.getStoredUser();
    if (user) {
      console.log('📂 Utilisateur chargé du localStorage:', user.email);
      this.currentUserSubject.next(user);
    }
  }

  private getStoredUser(): StudentResponse | null {
    try {
      const s = localStorage.getItem('currentUser');
      if (!s) return null;

      const user = JSON.parse(s);

      // NORMALISATION CRITIQUE - Corriger le format des rôles
      if (user && user.roles) {
        console.log('📂 Rôles stockés (bruts):', user.roles);
        const normalizedRoles = this.normalizeRoles(user.roles);
        user.roles = normalizedRoles;

        // Mettre à jour le localStorage avec le format corrigé
        localStorage.setItem('currentUser', JSON.stringify(user));
        console.log('✅ Rôles corrigés dans localStorage:', normalizedRoles);
      }

      return user;
    } catch (e) {
      console.error('❌ Erreur parsing stored user:', e);
      return null;
    }
  }

  private storeTokens(res: AuthResponse): void {
    localStorage.setItem('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
    if (res.user) {
      // Les rôles sont déjà normalisés dans login()
      localStorage.setItem('currentUser', JSON.stringify(res.user));
      this.currentUserSubject.next(res.user);
    }
  }

  /**
   * ========== GESTION DES TOKENS ==========
   */
  isTokenExpired(): boolean {
    const token = this.accessToken;
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000;
      return Date.now() >= expiry;
    } catch {
      return true;
    }
  }

  shouldRefreshToken(): boolean {
    if (this.isTokenExpired()) return true;

    const token = this.accessToken;
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const expiry = payload.exp * 1000;
      const refreshThreshold = 5 * 60 * 1000;
      return Date.now() >= (expiry - refreshThreshold);
    } catch {
      return false;
    }
  }

  getUserClubId(): number | null {
    const user = this.getStoredUser();
    // Si tu as cette information dans l'utilisateur
    return (user as any)?.clubId || null;
  }

  /**
   * Récupère le nom du club de l'utilisateur
   */
  getUserClubName(): string | null {
    const user = this.getStoredUser();
    return (user as any)?.clubName || null;
  }
}
