import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StudentResponse } from './auth.service'; // Import depuis auth.service

// Interface pour la mise à jour du profil utilisateur
export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  studentId?: string;
}

// Interface pour le changement de mot de passe
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// Interface pour les statistiques utilisateur
export interface UserStats {
  totalClubs: number;
  clubsAsPresident: number;
  clubsAsMember: number;
  pendingRequests: number;
  lastLogin: string;
}

// ✅ Interface pour la réponse utilisateur (pour getAllUsers)
export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
  enabled: boolean;
  roles?: any[];
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  // ========== MÉTHODES POUR ADMIN ==========

  /**
   * ✅ Récupérer tous les utilisateurs (pour admin)
   * GET /api/users
   */
  getAllUsers(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(`${this.api}/users`);
  }

  /**
   * ✅ Récupérer un utilisateur par ID (pour admin)
   * GET /api/users/{id}
   */
  getUserById(id: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.api}/users/${id}`);
  }

  /**
   * ✅ Rechercher des utilisateurs (pour les administrateurs)
   * GET /api/users/search?q=...
   */
  searchUsers(query: string, role?: string): Observable<UserResponse[]> {
    let url = `${this.api}/users/search?q=${query}`;
    if (role) {
      url += `&role=${role}`;
    }
    return this.http.get<UserResponse[]>(url);
  }

  /**
   * ✅ Changer le rôle d'un utilisateur (admin seulement)
   * PUT /api/admin/users/{userId}/role
   */
  changeUserRole(userId: number, role: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/admin/users/${userId}/role`, { role });
  }

  /**
   * ✅ Désactiver un compte utilisateur (admin seulement)
   * PUT /api/admin/users/{userId}/deactivate
   */
  deactivateUser(userId: number): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/admin/users/${userId}/deactivate`, {});
  }

  /**
   * ✅ Réactiver un compte utilisateur (admin seulement)
   * PUT /api/admin/users/{userId}/activate
   */
  activateUser(userId: number): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/admin/users/${userId}/activate`, {});
  }

  // ========== MÉTHODES POUR UTILISATEUR CONNECTÉ ==========

  /**
   * Récupérer le profil complet de l'utilisateur
   * GET /api/users/{id}/profile ou /api/users/me/profile
   */
  getUserProfile(userId?: number): Observable<StudentResponse> {
    const id = userId || 'me';
    return this.http.get<StudentResponse>(`${this.api}/users/${id}/profile`);
  }

  /**
   * Mettre à jour le profil utilisateur
   * PUT /api/users/profile
   */
  updateProfile(data: UpdateProfileRequest): Observable<StudentResponse> {
    return this.http.put<StudentResponse>(`${this.api}/users/profile`, data);
  }

  /**
   * Changer le mot de passe
   * PUT /api/users/change-password
   */
  changePassword(data: ChangePasswordRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/users/change-password`, data);
  }

  /**
   * Récupérer les clubs de l'utilisateur
   * GET /api/users/me/clubs
   */
  getUserClubs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/users/me/clubs`);
  }

  /**
   * Récupérer les clubs où l'utilisateur est président
   * GET /api/users/me/clubs?role=president
   */
  getClubsAsPresident(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/users/me/clubs?role=president`);
  }

  /**
   * Récupérer les clubs où l'utilisateur est membre du bureau
   * GET /api/users/me/clubs?role=board-member
   */
  getClubsAsBoardMember(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/users/me/clubs?role=board-member`);
  }

  /**
   * Récupérer les demandes d'adhésion de l'utilisateur
   * GET /api/users/me/membership-requests
   */
  getMembershipRequests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/users/me/membership-requests`);
  }

  /**
   * Récupérer les statistiques de l'utilisateur
   * GET /api/users/me/stats
   */
  getUserStats(): Observable<UserStats> {
    return this.http.get<UserStats>(`${this.api}/users/me/stats`);
  }

  /**
   * Vérifier si un email existe déjà
   * GET /api/users/check-email?email=...
   */
  checkEmailExists(email: string): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(`${this.api}/users/check-email?email=${email}`);
  }

  /**
   * Vérifier si un numéro étudiant existe déjà
   * GET /api/users/check-student-id?studentId=...
   */
  checkStudentIdExists(studentId: string): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(`${this.api}/users/check-student-id?studentId=${studentId}`);
  }

  /**
   * Télécharger la photo de profil
   * POST /api/users/upload-photo
   */
  uploadProfilePhoto(file: File): Observable<{ photoUrl: string }> {
    const formData = new FormData();
    formData.append('photo', file);
    return this.http.post<{ photoUrl: string }>(`${this.api}/users/upload-photo`, formData);
  }

  /**
   * Supprimer la photo de profil
   * DELETE /api/users/delete-photo
   */
  deleteProfilePhoto(): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api}/users/delete-photo`);
  }

  /**
   * Activer/désactiver les notifications
   * PUT /api/users/notification-settings
   */
  updateNotificationSettings(settings: any): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api}/users/notification-settings`, settings);
  }

  /**
   * Récupérer les paramètres de notification
   * GET /api/users/notification-settings
   */
  getNotificationSettings(): Observable<any> {
    return this.http.get<any>(`${this.api}/users/notification-settings`);
  }

  /**
   * Exporter les données utilisateur (GDPR compliance)
   * GET /api/users/export-data
   */
  exportUserData(): Observable<Blob> {
    return this.http.get(`${this.api}/users/export-data`, {
      responseType: 'blob'
    });
  }

  /**
   * Demander la suppression du compte
   * POST /api/users/request-deletion
   */
  requestAccountDeletion(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/users/request-deletion`, {});
  }

  /**
   * Vérifier le statut de vérification email
   * GET /api/users/email-verification-status
   */
  checkEmailVerification(): Observable<{ verified: boolean }> {
    return this.http.get<{ verified: boolean }>(`${this.api}/users/email-verification-status`);
  }

  /**
   * Renvoyer l'email de vérification
   * POST /api/users/resend-verification
   */
  resendVerificationEmail(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/users/resend-verification`, {});
  }
}
