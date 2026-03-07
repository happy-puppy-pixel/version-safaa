import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MembershipService } from '../../core/services/membership.service';
import { ClubService } from '../../core/services/club.service';
import { AuthService } from '../../core/services/auth.service';
import { ClubJoinRequestService, ClubJoinRequest } from '../../core/services/club-join-request.service';
import { MockClubJoinRequestService } from '../../core/services/mock-club-join-request.service';

@Component({
  selector: 'app-hr-manager-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="hr-dashboard">
      <div class="dashboard-header">
        <h1>Gestion des Ressources Humaines</h1>
        <div class="header-info">
          <div class="info-item">
            <i class="fas fa-users"></i>
            <span>{{ totalMembers }} membres</span>
          </div>
          <div class="info-item">
            <i class="fas fa-clock"></i>
            <span>{{ pendingApplications }} candidatures</span>
          </div>
          <div class="info-item">
            <i class="fas fa-chart-line"></i>
            <span>{{ retentionRate }}% rétention</span>
          </div>
        </div>
      </div>

      <!-- Onglets RH -->
      <div class="hr-tabs">
        <button
          [class.active]="activeTab === 'applications'"
          (click)="activeTab = 'applications'">
          <i class="fas fa-clipboard-list"></i>
          <span>Candidatures</span>
          @if (pendingApplications > 0) {
            <span class="badge">{{ pendingApplications }}</span>
          }
        </button>
        <button
          [class.active]="activeTab === 'members'"
          (click)="activeTab = 'members'">
          <i class="fas fa-user-friends"></i>
          <span>Membres</span>
        </button>
        <button
          [class.active]="activeTab === 'attendance'"
          (click)="activeTab = 'attendance'">
          <i class="fas fa-calendar-check"></i>
          <span>Présences</span>
        </button>
        <button
          [class.active]="activeTab === 'evaluation'"
          (click)="activeTab = 'evaluation'">
          <i class="fas fa-star"></i>
          <span>Évaluations</span>
        </button>
        <button
          [class.active]="activeTab === 'communication'"
          (click)="activeTab = 'communication'">
          <i class="fas fa-comments"></i>
          <span>Communication</span>
        </button>
      </div>

      <!-- Contenu des onglets -->
      <div class="tab-content">
        <!-- Candidatures -->
        @if (activeTab === 'applications') {
          <div class="applications-section">
            <div class="section-header">
              <h2>Demandes d'intégration de club</h2>
              <div class="filter-controls">
                <select [(ngModel)]="applicationClubFilter" (change)="filterJoinRequests()">
                  <option value="">Tous les clubs</option>
                  @for (club of clubs; track club.id) {
                    <option [value]="club.id">{{ club.name }}</option>
                  }
                </select>
                <select [(ngModel)]="applicationDateFilter" (change)="filterJoinRequests()">
                  <option value="">Toutes les dates</option>
                  <option value="today">Aujourd'hui</option>
                  <option value="week">Cette semaine</option>
                  <option value="month">Ce mois</option>
                </select>
              </div>
            </div>

            <div class="applications-grid">
              @for (request of filteredJoinRequests; track request.id) {
                <div class="application-card">
                  <div class="application-header">
                    <div class="applicant-info">
                      <div class="avatar">
                        {{ getInitials(request.studentName.split(' ')[0], request.studentName.split(' ')[1] || '') }}
                      </div>
                      <div>
                        <h4>{{ request.studentName }}</h4>
                        <p class="email">{{ request.email }}</p>
                        <p class="club">Club: {{ request.clubName }}</p>
                      </div>
                    </div>
                    <div class="application-meta">
                      <span class="date">Postulé le {{ formatDate(request.createdAt) }}</span>
                      <span class="status" [class]="request.status.toLowerCase()">{{ getStatusLabel(request.status) }}</span>
                    </div>
                  </div>

                  <div class="application-body">
                    <div class="application-details">
                      <div class="detail">
                        <i class="fas fa-graduation-cap"></i>
                        <span>Filière: {{ request.filiere }}</span>
                      </div>
                      <div class="detail">
                        <i class="fas fa-bullhorn"></i>
                        <span>Motivation: {{ request.motivation }}</span>
                      </div>
                      @if (request.comments) {
                        <div class="detail">
                          <i class="fas fa-comment"></i>
                          <span>Commentaires: {{ request.comments }}</span>
                        </div>
                      }
                    </div>
                  </div>

                  <div class="application-actions">
                    @if (request.status === 'PENDING') {
                      <button class="btn-success" (click)="approveJoinRequest(request)">
                        <i class="fas fa-check"></i>
                        <span>Accepter</span>
                      </button>
                      <button class="btn-danger" (click)="rejectJoinRequest(request)">
                        <i class="fas fa-times"></i>
                        <span>Refuser</span>
                      </button>
                    }
                    <button class="btn-secondary" (click)="contactStudent(request)">
                      <i class="fas fa-envelope"></i>
                      <span>Contacter</span>
                    </button>
                    @if (request.status !== 'PENDING' && request.id) {
                      <button class="btn-secondary" (click)="deleteRequest(request.id!)">
                        <i class="fas fa-trash"></i>
                        <span>Supprimer</span>
                      </button>
                    }
                  </div>
                </div>
              }

              @if (filteredJoinRequests.length === 0) {
                <div class="empty-state">
                  <i class="fas fa-clipboard-check"></i>
                  <p>Aucune demande d'intégration en attente</p>
                </div>
              }
            </div>
          </div>
        }

        <!-- Membres -->
        @if (activeTab === 'members') {
          <div class="members-section">
            <div class="section-toolbar">
              <div class="search-filter">
                <input
                  type="text"
                  placeholder="Rechercher un membre..."
                  [(ngModel)]="memberSearch"
                  (input)="filterMembers()"
                >
                <select [(ngModel)]="memberClubFilter" (change)="filterMembers()">
                  <option value="">Tous les clubs</option>
                  @for (club of clubs; track club.id) {
                    <option [value]="club.id">{{ club.name }}</option>
                  }
                </select>
                <select [(ngModel)]="memberStatusFilter" (change)="filterMembers()">
                  <option value="">Tous les statuts</option>
                  <option value="ACTIVE">Actifs</option>
                  <option value="PENDING">En attente</option>
                  <option value="EXPIRED">Expirés</option>
                </select>
              </div>
              <button class="btn-primary" (click)="showAddMemberModal = true">
                <i class="fas fa-user-plus"></i>
                <span>Ajouter un membre</span>
              </button>
            </div>

            <div class="members-table">
              <table>
                <thead>
                <tr>
                  <th>Membre</th>
                  <th>Club</th>
                  <th>Statut</th>
                  <th>Date d'adhésion</th>
                  <th>Événements</th>
                  <th>Évaluation</th>
                  <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                  @for (member of filteredMembers; track member.id) {
                    <tr>
                      <td class="member-cell">
                        <div class="avatar">
                          {{ getInitials(member.studentFirstName, member.studentLastName) }}
                        </div>
                        <div class="member-details">
                          <strong>{{ member.studentFirstName }} {{ member.studentLastName }}</strong>
                          <span>{{ member.studentEmail }}</span>
                        </div>
                      </td>
                      <td>{{ getClubName(member.clubId) }}</td>
                      <td>
                        <span class="status-badge" [class]="member.status.toLowerCase()">
                          {{ getStatusLabel(member.status) }}
                        </span>
                      </td>
                      <td>{{ formatDate(member.startDate) }}</td>
                      <td>{{ member.eventsAttended || 0 }} / {{ member.totalEvents || 0 }}</td>
                      <td>
                        <div class="rating">
                          @for (star of [1,2,3,4,5]; track star) {
                            <i
                              class="fas fa-star"
                              [class.active]="star <= (member.rating || 0)"
                              [class.half]="star === this.getCeil(member.rating || 0) && (member.rating || 0) % 1 >= 0.5">
                            </i>
                          }
                          <span class="rating-value">{{ member.rating || 'N/A' }}</span>
                        </div>
                      </td>
                      <td>
                        <div class="member-actions">
                          <button class="btn-icon" (click)="viewMemberProfile(member)" title="Profil">
                            <i class="fas fa-eye"></i>
                          </button>
                          <button class="btn-icon" (click)="editMember(member)" title="Modifier">
                            <i class="fas fa-edit"></i>
                          </button>
                          <button class="btn-icon" (click)="evaluateMember(member)" title="Évaluer">
                            <i class="fas fa-star"></i>
                          </button>
                          <button class="btn-icon danger" (click)="removeMember(member)" title="Retirer">
                            <i class="fas fa-user-minus"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <!-- Présences -->
        @if (activeTab === 'attendance') {
          <div class="attendance-section">
            <div class="attendance-header">
              <h2>Suivi des présences</h2>
              <div class="period-selector">
                <select [(ngModel)]="attendancePeriod">
                  <option value="month">Ce mois</option>
                  <option value="quarter">Ce trimestre</option>
                  <option value="year">Cette année</option>
                </select>
              </div>
            </div>

            <div class="attendance-stats">
              <div class="stat-card">
                <div class="stat-value">{{ attendanceRate }}%</div>
                <div class="stat-label">Taux de présence moyen</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ activeMembers }}</div>
                <div class="stat-label">Membres actifs</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ totalEvents }}</div>
                <div class="stat-label">Événements organisés</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">{{ averageAttendance }}</div>
                <div class="stat-label">Participation moyenne</div>
              </div>
            </div>

            <div class="attendance-chart">
              <h3>Présences par événement</h3>
              <div class="chart-container">
                <!-- Graphique des présences -->
                <div class="chart-bars">
                  @for (event of eventAttendance; track event.name) {
                    <div class="bar-group">
                      <div class="bar-label">{{ event.name }}</div>
                      <div class="bar-container">
                        <div
                          class="bar present"
                          [style.width]="(event.present / event.total * 100) + '%'"
                          [title]="event.present + ' présents'">
                        </div>
                        <div
                          class="bar absent"
                          [style.width]="(event.absent / event.total * 100) + '%'"
                          [title]="event.absent + ' absents'">
                        </div>
                      </div>
                      <div class="bar-value">{{ this.round(event.present / event.total * 100) }}%</div>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Évaluations -->
        @if (activeTab === 'evaluation') {
          <div class="evaluation-section">
            <h2>Évaluations des membres</h2>

            <div class="evaluation-criteria">
              <div class="criteria-list">
                <h3>Critères d'évaluation</h3>
                <div class="criteria-item">
                  <span>Participation aux événements</span>
                  <input type="range" min="0" max="10" [(ngModel)]="criteria.participation">
                  <span>{{ criteria.participation }}/10</span>
                </div>
                <div class="criteria-item">
                  <span>Engagement dans le club</span>
                  <input type="range" min="0" max="10" [(ngModel)]="criteria.engagement">
                  <span>{{ criteria.engagement }}/10</span>
                </div>
                <div class="criteria-item">
                  <span>Contribution aux projets</span>
                  <input type="range" min="0" max="10" [(ngModel)]="criteria.contribution">
                  <span>{{ criteria.contribution }}/10</span>
                </div>
                <div class="criteria-item">
                  <span>Esprit d'équipe</span>
                  <input type="range" min="0" max="10" [(ngModel)]="criteria.teamwork">
                  <span>{{ criteria.teamwork }}/10</span>
                </div>
              </div>

              <div class="evaluation-summary">
                <h3>Résumé de l'évaluation</h3>
                <div class="total-score">
                  <div class="score-value">{{ totalScore }}/40</div>
                  <div class="score-grade">{{ getGrade(totalScore) }}</div>
                </div>
                <div class="evaluation-notes">
                  <label>Notes complémentaires</label>
                  <textarea [(ngModel)]="evaluationNotes" rows="4" placeholder="Ajoutez des commentaires..."></textarea>
                </div>
                <button class="btn-primary" (click)="saveEvaluation()">
                  <i class="fas fa-save"></i>
                  <span>Sauvegarder l'évaluation</span>
                </button>
              </div>
            </div>
          </div>
        }

        <!-- Communication -->
        @if (activeTab === 'communication') {
          <div class="communication-section">
            <h2>Communication avec les membres</h2>

            <div class="communication-tools">
              <div class="tool-card">
                <div class="tool-icon">
                  <i class="fas fa-envelope-open-text"></i>
                </div>
                <h3>Emails groupés</h3>
                <p>Envoyez des emails à des groupes spécifiques</p>
                <button class="btn-secondary" (click)="openEmailTool()">
                  <i class="fas fa-paper-plane"></i>
                  <span>Composer</span>
                </button>
              </div>

              <div class="tool-card">
                <div class="tool-icon">
                  <i class="fas fa-bell"></i>
                </div>
                <h3>Notifications</h3>
                <p>Gérez les notifications et rappels</p>
                <button class="btn-secondary" (click)="openNotificationsTool()">
                  <i class="fas fa-cog"></i>
                  <span>Configurer</span>
                </button>
              </div>

              <div class="tool-card">
                <div class="tool-icon">
                  <i class="fas fa-chart-bar"></i>
                </div>
                <h3>Sondages</h3>
                <p>Créez des sondages pour recueillir des avis</p>
                <button class="btn-secondary" (click)="createSurvey()">
                  <i class="fas fa-poll"></i>
                  <span>Créer</span>
                </button>
              </div>

              <div class="tool-card">
                <div class="tool-icon">
                  <i class="fas fa-file-export"></i>
                </div>
                <h3>Rapports</h3>
                <p>Générez des rapports d'activité</p>
                <button class="btn-secondary" (click)="generateReport()">
                  <i class="fas fa-download"></i>
                  <span>Télécharger</span>
                </button>
              </div>
            </div>

            <div class="recent-communications">
              <h3>Communications récentes</h3>
              <div class="communications-list">
                @for (comm of recentCommunications; track comm.id) {
                  <div class="communication-item">
                    <div class="comm-icon">
                      <i [class]="comm.icon"></i>
                    </div>
                    <div class="comm-details">
                      <h4>{{ comm.title }}</h4>
                      <p>{{ comm.description }}</p>
                      <span class="comm-date">{{ comm.date }}</span>
                    </div>
                    <div class="comm-stats">
                      <span><i class="fas fa-user"></i> {{ comm.recipients }}</span>
                      <span><i class="fas fa-eye"></i> {{ comm.views }}%</span>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- Modal d'ajout de membre -->
    @if (showAddMemberModal) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Ajouter un nouveau membre</h3>
            <button class="btn-close" (click)="closeModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="addNewMember()">
              <div class="form-group">
                <label>Étudiant *</label>
                <select [(ngModel)]="newMember.studentId" name="studentId" required>
                  <option value="">Sélectionner un étudiant</option>
                  <!-- Liste des étudiants -->
                </select>
              </div>
              <div class="form-group">
                <label>Club *</label>
                <select [(ngModel)]="newMember.clubId" name="clubId" required>
                  <option value="">Sélectionner un club</option>
                  @for (club of clubs; track club.id) {
                    <option [value]="club.id">{{ club.name }}</option>
                  }
                </select>
              </div>
              <div class="form-group">
                <label>Rôle</label>
                <select [(ngModel)]="newMember.role" name="role">
                  <option value="MEMBER">Membre</option>
                  <option value="VOLUNTEER">Bénévole</option>
                  <option value="INTERN">Stagiaire</option>
                </select>
              </div>
              <div class="form-group">
                <label>Date de début *</label>
                <input type="date" [(ngModel)]="newMember.startDate" name="startDate" required>
              </div>
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeModal()">Annuler</button>
                <button type="submit" class="btn-primary">Ajouter</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }
  `,
  styleUrls: ['./hr-manager-dashboard.core.css']
})
export class HRManagerDashboardComponent implements OnInit {
  private readonly membershipService = inject(MembershipService);
  private readonly clubService = inject(ClubService);
  private readonly auth = inject(AuthService);
  private readonly joinRequestService = inject(MockClubJoinRequestService); // Utiliser le mock pour tester

  // États
  activeTab: 'applications' | 'members' | 'attendance' | 'evaluation' | 'communication' = 'applications';

  // Données
  clubs: any[] = [];
  allApplications: any[] = [];
  filteredApplications: any[] = [];
  allMembers: any[] = [];
  filteredMembers: any[] = [];
  
  // Demandes d'intégration de club
  clubJoinRequests: ClubJoinRequest[] = [];
  filteredJoinRequests: ClubJoinRequest[] = [];

  // Filtres
  applicationClubFilter: string = '';
  applicationDateFilter: string = '';
  memberSearch: string = '';
  memberClubFilter: string = '';
  memberStatusFilter: string = '';
  attendancePeriod: string = 'month';

  // Statistiques
  totalMembers: number = 0;
  pendingApplications: number = 0;
  retentionRate: number = 85.5;
  attendanceRate: number = 72.3;
  activeMembers: number = 0;
  totalEvents: number = 0;
  averageAttendance: number = 0;

  // Évaluations
  criteria = {
    participation: 8,
    engagement: 7,
    contribution: 6,
    teamwork: 9
  };
  evaluationNotes: string = '';

  // Communication
  recentCommunications = [
    { id: 1, icon: 'fas fa-envelope', title: 'Bienvenue nouveaux membres', description: 'Email de bienvenue envoyé aux nouveaux membres', date: '2024-01-15', recipients: 45, views: 78 },
    { id: 2, icon: 'fas fa-bell', title: 'Rappel événement', description: 'Notification pour l\'événement de demain', date: '2024-01-14', recipients: 120, views: 92 },
    { id: 3, icon: 'fas fa-poll', title: 'Sondage satisfaction', description: 'Sondage sur les activités du club', date: '2024-01-10', recipients: 85, views: 65 },
    { id: 4, icon: 'fas fa-file-alt', title: 'Rapport mensuel', description: 'Rapport d\'activité du mois dernier', date: '2024-01-05', recipients: 15, views: 100 }
  ];

  // Données de test
  eventAttendance = [
    { name: 'Workshop Tech', present: 45, absent: 5, total: 50 },
    { name: 'Tournoi Sport', present: 38, absent: 12, total: 50 },
    { name: 'Conférence Art', present: 42, absent: 8, total: 50 },
    { name: 'Réunion Générale', present: 48, absent: 2, total: 50 },
    { name: 'Atelier RH', present: 35, absent: 15, total: 50 }
  ];

  // Nouveau membre
  showAddMemberModal = false;
  newMember = {
    studentId: '',
    clubId: '',
    role: 'MEMBER',
    startDate: new Date().toISOString().split('T')[0]
  };

  ngOnInit(): void {
    this.loadHRData();
  }

  private loadHRData(): void {
    // Charger les clubs
    this.clubService.getAll().subscribe({
      next: (clubs) => {
        this.clubs = clubs || [];
        this.loadApplications();
        this.loadClubJoinRequests();
        this.loadMembers();
        this.calculateStatistics();
      },
      error: (e: any) => console.error('Erreur chargement clubs:', e)
    });
  }

  private loadApplications(): void {
    // Simuler des candidatures en attente
    this.allApplications = [
      {
        id: 1,
        studentId: 101,
        studentFirstName: 'Ahmed',
        studentLastName: 'Benali',
        studentEmail: 'ahmed.benali@estn.ma',
        clubId: 1,
        createdAt: '2024-01-15T10:30:00',
        studyYear: '2ème année',
        motivation: 'Passionné par la technologie et le développement',
        skills: 'Java, Python, Git'
      }
    ];

    this.filteredApplications = [...this.allApplications];
    this.pendingApplications = this.allApplications.length;
  }

  private loadMembers(): void {
    // Charger les membres depuis le service
    this.membershipService.getAll().subscribe({
      next: (members) => {
        this.allMembers = members || [];
        this.filteredMembers = [...this.allMembers];
        this.totalMembers = this.allMembers.filter(m => m.status === 'ACTIVE').length;
        this.activeMembers = this.allMembers.filter(m => m.status === 'ACTIVE').length;
      },
      error: (e: any) => console.error('Erreur chargement membres:', e)
    });
  }

  private calculateStatistics(): void {
    // Calculer les statistiques RH
    this.retentionRate = 85.5;
    this.attendanceRate = 72.3;
    this.totalEvents = this.eventAttendance.length;
    this.averageAttendance = this.round(
      this.eventAttendance.reduce((sum, event) => sum + (event.present / event.total * 100), 0) /
      this.eventAttendance.length
    );
  }

  // AJOUT DES MÉTHODES MANQUANTES
  getCeil(value: number): number {
    return Math.ceil(value);
  }

  round(value: number): number {
    return Math.round(value);
  }

  filterApplications(): void {
    let filtered = [...this.allApplications];

    // Filtrer par club
    if (this.applicationClubFilter) {
      filtered = filtered.filter(app => app.clubId.toString() === this.applicationClubFilter);
    }

    // Filtrer par date
    if (this.applicationDateFilter) {
      const now = new Date();
      filtered = filtered.filter(app => {
        const appDate = new Date(app.createdAt);
        switch (this.applicationDateFilter) {
          case 'today':
            return appDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return appDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
            return appDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    this.filteredApplications = filtered;
  }

  filterMembers(): void {
    let filtered = [...this.allMembers];

    // Filtrer par recherche
    if (this.memberSearch) {
      const searchLower = this.memberSearch.toLowerCase();
      filtered = filtered.filter(member =>
        `${member.studentFirstName} ${member.studentLastName}`.toLowerCase().includes(searchLower) ||
        member.studentEmail.toLowerCase().includes(searchLower)
      );
    }

    // Filtrer par club
    if (this.memberClubFilter) {
      filtered = filtered.filter(member => member.clubId.toString() === this.memberClubFilter);
    }

    // Filtrer par statut
    if (this.memberStatusFilter) {
      filtered = filtered.filter(member => member.status === this.memberStatusFilter);
    }

    this.filteredMembers = filtered;
  }

  // Méthodes utilitaires
  getClubName(clubId: number): string {
    const club = this.clubs.find(c => c.id === clubId);
    return club ? club.name : 'Club inconnu';
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'ACTIVE': 'Actif',
      'PENDING': 'En attente',
      'APPROVED': 'Approuvée',
      'REJECTED': 'Rejetée',
      'EXPIRED': 'Expiré'
    };
    return labels[status] || status;
  }

  formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  get totalScore(): number {
    return Object.values(this.criteria).reduce((sum, score) => sum + score, 0);
  }

  getGrade(score: number): string {
    if (score >= 36) return 'Excellent';
    if (score >= 32) return 'Très bien';
    if (score >= 28) return 'Bien';
    if (score >= 24) return 'Satisfaisant';
    return 'À améliorer';
  }

  // Méthodes d'actions
  approveApplication(application: any): void {
    if (confirm(`Accepter la candidature de ${application.studentFirstName} ${application.studentLastName} ?`)) {
      // Implémenter l'acceptation
      this.allApplications = this.allApplications.filter(app => app.id !== application.id);
      this.filterApplications();
      this.pendingApplications = this.allApplications.length;
      alert('Candidature acceptée');
    }
  }

  rejectApplication(application: any): void {
    const reason = prompt('Raison du refus (optionnel):');
    if (reason !== null) {
      // Implémenter le rejet
      this.allApplications = this.allApplications.filter(app => app.id !== application.id);
      this.filterApplications();
      this.pendingApplications = this.allApplications.length;
      alert('Candidature rejetée');
    }
  }

  contactApplicant(application: any): void {
    // Ouvrir l'interface de contact
    window.location.href = `mailto:${application.studentEmail}`;
  }

  viewApplicantProfile(application: any): void {
    console.log('Voir profil:', application);
  }

  viewMemberProfile(member: any): void {
    console.log('Voir profil membre:', member);
  }

  editMember(member: any): void {
    console.log('Modifier membre:', member);
  }

  evaluateMember(member: any): void {
    console.log('Évaluer membre:', member);
  }

  removeMember(member: any): void {
    if (confirm(`Retirer ${member.studentFirstName} ${member.studentLastName} du club ?`)) {
      this.membershipService.delete(member.id).subscribe({
        next: () => {
          this.allMembers = this.allMembers.filter(m => m.id !== member.id);
          this.filterMembers();
          this.totalMembers = this.allMembers.filter(m => m.status === 'ACTIVE').length;
          alert('Membre retiré');
        },
        error: (e: any) => alert('Erreur: ' + e.error?.message)
      });
    }
  }

  openEmailTool(): void {
    alert('Ouvrir l\'outil d\'emails groupés');
  }

  openNotificationsTool(): void {
    alert('Ouvrir la configuration des notifications');
  }

  createSurvey(): void {
    alert('Créer un nouveau sondage');
  }

  generateReport(): void {
    alert('Générer un rapport RH');
  }

  saveEvaluation(): void {
    const evaluation = {
      criteria: { ...this.criteria },
      totalScore: this.totalScore,
      grade: this.getGrade(this.totalScore),
      notes: this.evaluationNotes,
      date: new Date().toISOString()
    };

    console.log('Évaluation sauvegardée:', evaluation);
    alert('Évaluation sauvegardée avec succès');

    // Réinitialiser
    this.criteria = { participation: 8, engagement: 7, contribution: 6, teamwork: 9 };
    this.evaluationNotes = '';
  }

  addNewMember(): void {
    if (!this.newMember.studentId || !this.newMember.clubId || !this.newMember.startDate) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Implémenter l'ajout du membre
    console.log('Nouveau membre:', this.newMember);
    alert('Membre ajouté avec succès');
    this.closeModal();
    this.loadMembers();
  }

  closeModal(): void {
    this.showAddMemberModal = false;
    this.newMember = {
      studentId: '',
      clubId: '',
      role: 'MEMBER',
      startDate: new Date().toISOString().split('T')[0]
    };
  }

  // Méthodes pour les demandes d'intégration de club
  loadClubJoinRequests(): void {
    this.joinRequestService.getAllRequests().subscribe({
      next: (requests) => {
        this.clubJoinRequests = requests;
        this.filteredJoinRequests = requests;
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des demandes:', error);
      }
    });
  }

  filterJoinRequests(): void {
    let filtered = [...this.clubJoinRequests];

    // Filtrer par club
    if (this.applicationClubFilter) {
      filtered = filtered.filter(req => req.clubId.toString() === this.applicationClubFilter);
    }

    // Filtrer par date
    if (this.applicationDateFilter) {
      const now = new Date();
      filtered = filtered.filter(req => {
        const reqDate = new Date(req.createdAt);
        switch (this.applicationDateFilter) {
          case 'today':
            return reqDate.toDateString() === now.toDateString();
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            return reqDate >= weekAgo;
          case 'month':
            const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
            return reqDate >= monthAgo;
          default:
            return true;
        }
      });
    }

    this.filteredJoinRequests = filtered;
  }

  approveJoinRequest(request: ClubJoinRequest): void {
    const comments = prompt('Ajoutez des commentaires (optionnel):');
    if (request.id) {
      this.joinRequestService.approveRequest(request.id, comments || undefined).subscribe({
        next: () => {
          alert(`Demande de ${request.studentName} approuvée avec succès!`);
          this.loadClubJoinRequests(); // Recharger la liste
        },
        error: (e) => {
          console.error('Erreur lors de l\'approbation:', e);
          alert('Erreur lors de l\'approbation de la demande');
        }
      });
    }
  }

  rejectJoinRequest(request: ClubJoinRequest): void {
    const comments = prompt('Raison du rejet (obligatoire):');
    if (!comments) {
      alert('Veuillez fournir une raison pour le rejet');
      return;
    }
    
    if (request.id) {
      this.joinRequestService.rejectRequest(request.id, comments).subscribe({
        next: () => {
          alert(`Demande de ${request.studentName} rejetée`);
          this.loadClubJoinRequests(); // Recharger la liste
        },
        error: (e) => {
          console.error('Erreur lors du rejet:', e);
          alert('Erreur lors du rejet de la demande');
        }
      });
    }
  }

  deleteRequest(requestId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette demande?')) {
      this.joinRequestService.deleteRequest(requestId).subscribe({
        next: () => {
          alert('Demande supprimée avec succès');
          this.loadClubJoinRequests(); // Recharger la liste
        },
        error: (e) => {
          console.error('Erreur lors de la suppression:', e);
          alert('Erreur lors de la suppression de la demande');
        }
      });
    }
  }

  contactStudent(request: ClubJoinRequest): void {
    // Ouvrir le client email avec l'adresse de l'étudiant
    window.location.href = `mailto:${request.email}?subject=Demande d'intégration - ${request.clubName}`;
  }
}
