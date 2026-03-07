import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { AuthService } from '../../core/services/auth.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClubJoinRequestService, CreateClubJoinRequest } from '../../core/services/club-join-request.service';
import { MockClubJoinRequestService } from '../../core/services/mock-club-join-request.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="student-dashboard">
      <!-- Compact Header -->
      <section class="dashboard-header">
        <div class="header-content">
          <div class="welcome-section">
            <h1 class="dashboard-title">
              <span class="welcome-text">Bienvenue</span>
              <span class="brand-text">eStudent Clubs</span>
            </h1>
            <p class="dashboard-subtitle">
              Découvrez les clubs et rejoignez notre communauté
            </p>
          </div>
          <div class="stats-section">
            <div class="stat-card">
              <span class="stat-number">{{ clubs.length }}</span>
              <span class="stat-label">Clubs</span>
            </div>
            <div class="stat-card">
              <span class="stat-number">{{ totalMembers }}</span>
              <span class="stat-label">Étudiants</span>
            </div>
            <div class="stat-card">
              <span class="stat-number">{{ totalEvents }}</span>
              <span class="stat-label">Événements</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Clubs Section -->
      <section class="clubs-section">
        <div class="section-header">
          <h2 class="section-title">
            <i class="fas fa-th-large"></i>
            Explorez Nos Clubs
          </h2>
          <p class="section-subtitle">
            Trouvez le club qui correspond à vos passions et intérêts
          </p>
        </div>

        @if (loading) {
          <div class="loading-container">
            <div class="loading-spinner">
              <i class="fas fa-spinner fa-spin"></i>
            </div>
            <p>Chargement des clubs...</p>
          </div>
        }

        @if (error) {
          <div class="error-container">
            <i class="fas fa-exclamation-circle"></i>
            <p>{{ error }}</p>
          </div>
        }

        @if (!loading && !error) {
          <div class="clubs-grid">
            @for (club of clubs; track club.id; let index = $index) {
              <div class="club-card" [style.animation-delay]="'0.' + index + 's'">
                <div class="club-image">
                  <img [src]="club.logoUrl || '/assets/default-club.jpg'" [alt]="club.name" />
                  <div class="club-overlay">
                    <div class="overlay-content">
                      <i class="fas fa-eye"></i>
                      <span>Voir détails</span>
                    </div>
                  </div>
                </div>
                <div class="club-content">
                  <div class="club-header">
                    <h3 class="club-name">{{ club.name }}</h3>
                    <span class="club-status" [class.active]="club.isActive">
                      {{ club.isActive ? 'Actif' : 'Inactif' }}
                    </span>
                  </div>
                  <p class="club-description">
                    {{ club.description || 'Découvrez ce club passionnant...' }}
                  </p>
                  <div class="club-stats">
                    <div class="club-stat">
                      <i class="fas fa-users"></i>
                      <span>{{ club.memberCount || 0 }} membres</span>
                    </div>
                    <div class="club-stat">
                      <i class="fas fa-calendar"></i>
                      <span>{{ club.upcomingEvents || 0 }} événements</span>
                    </div>
                  </div>
                  <div class="club-actions">
                    <button 
                      class="btn-discover" 
                      (click)="discoverClub(club)"
                      [attr.aria-label]="'Découvrir ' + club.name">
                      <i class="fas fa-arrow-right"></i>
                      <span>Découvrir plus</span>
                    </button>
                    @if (club.isActive) {
                      <button 
                        class="btn-join"
                        (click)="joinClub(club)"
                        [attr.aria-label]="'Rejoindre ' + club.name">
                        <i class="fas fa-plus"></i>
                        <span>Rejoindre</span>
                      </button>
                    }
                  </div>
                </div>
              </div>
            }
          </div>
        }

        @if (!loading && !error && clubs.length === 0) {
          <div class="empty-state">
            <i class="fas fa-club"></i>
            <h3>Aucun club disponible</h3>
            <p>Revenez bientôt pour découvrir de nouveaux clubs passionnants !</p>
          </div>
        }
      </section>

      <!-- Section Actions -->
      <section class="actions-section">
        <div class="container">
          <div class="section-header">
            <h2 class="section-title">
              <i class="fas fa-cogs"></i>
              Actions Étudiant
            </h2>
            <p class="section-subtitle">
              Rejoignez un club ou proposez une nouvelle idée
            </p>
          </div>
          <div class="actions-grid">
            <!-- Intégrer un club -->
            <div class="action-card join-card">
              <div class="action-header">
                <i class="fas fa-user-plus"></i>
                <h3>Intégrer un Club</h3>
              </div>
              <p>Rejoignez notre communauté et participez à nos activités!</p>
              <button class="btn-submit" (click)="openJoinModal()">
                <i class="fas fa-user-plus"></i>
                Intégrer un club
              </button>
            </div>

            <!-- Proposer un nouveau club -->
            <div class="action-card propose-card">
              <div class="action-header">
                <i class="fas fa-lightbulb"></i>
                <h3>Proposer un Nouveau Club</h3>
              </div>
              <p>Avez-vous une idée pour un nouveau club? Partagez-la avec nous!</p>
              <button class="btn-submit" (click)="openProposeModal()">
                <i class="fas fa-lightbulb"></i>
                Proposer un nouveau club
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Modale Intégrer un Club -->
      @if (showJoinModal) {
        <div class="modal-overlay" (click)="closeJoinModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Intégrer un Club</h3>
              <button class="modal-close" (click)="closeJoinModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              <form [formGroup]="joinForm" (ngSubmit)="submitJoinRequest()" class="join-form">
                <div class="form-group">
                  <label>Club</label>
                  <select formControlName="clubId" required>
                    <option value="">Sélectionnez un club</option>
                    @for (club of clubs; track club.id) {
                      <option [value]="club.id">{{ club.name }}</option>
                    }
                  </select>
                </div>
                <div class="form-group">
                  <label>Nom complet</label>
                  <input formControlName="studentName" type="text" placeholder="Votre nom" required>
                </div>
                <div class="form-group">
                  <label>Email</label>
                  <input formControlName="email" type="email" placeholder="votre.email@exemple.com" required>
                </div>
                <div class="form-group">
                  <label>Filière</label>
                  <select formControlName="filiere" required>
                    <option value="">Sélectionnez votre filière</option>
                    <option value="Génie Informatique">Génie Informatique</option>
                    <option value="Génie Industriel">Génie Industriel</option>
                    <option value="Génie Électrique">Génie Électrique</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Motivation</label>
                  <textarea formControlName="motivation" placeholder="Pourquoi voulez-vous rejoindre ce club?" rows="4" required></textarea>
                </div>
                <div class="form-actions">
                  <button type="submit" class="btn-submit" [disabled]="joinForm.invalid || joinSubmitting">
                    @if (joinSubmitting) {
                      <i class="fas fa-spinner fa-spin"></i>
                      Envoi en cours...
                    } @else {
                      <i class="fas fa-paper-plane"></i>
                      Envoyer la demande
                    }
                  </button>
                  <button type="button" class="btn-cancel" (click)="closeJoinModal()">
                    <i class="fas fa-times"></i>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }

      <!-- Modale Proposer un Club -->
      @if (showProposeModal) {
        <div class="modal-overlay" (click)="closeProposeModal()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Proposer un Nouveau Club</h3>
              <button class="modal-close" (click)="closeProposeModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="modal-body">
              <form [formGroup]="proposeForm" (ngSubmit)="submitNewProposal()" class="propose-form">
                <div class="form-group">
                  <label>Nom du club</label>
                  <input formControlName="clubName" type="text" placeholder="Nom du club proposé" required>
                </div>
                <div class="form-group">
                  <label>Catégorie</label>
                  <select formControlName="category" required>
                    <option value="">Sélectionnez une catégorie</option>
                    <option value="culture">Culture</option>
                    <option value="voyage">Voyage</option>
                    <option value="evenement">Événement</option>
                    <option value="activite">Activité</option>
                    <option value="club">Club</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Description</label>
                  <textarea formControlName="description" placeholder="Décrivez votre idée de club" rows="3" required></textarea>
                </div>
                <div class="form-group">
                  <label>Objectifs</label>
                  <textarea formControlName="objectives" placeholder="Quels sont les objectifs de ce club?" rows="3" required></textarea>
                </div>
                <div class="form-group">
                  <label>Compétences requises</label>
                  <input formControlName="requiredSkills" type="text" placeholder="Compétences souhaitées pour les membres" required>
                </div>
                <div class="form-group">
                  <label>Votre nom</label>
                  <input formControlName="founderName" type="text" placeholder="Votre nom complet" required>
                </div>
                <div class="form-group">
                  <label>Votre email</label>
                  <input formControlName="founderEmail" type="email" placeholder="votre.email@exemple.com" required>
                </div>
                <div class="form-group">
                  <label>Votre filière</label>
                  <select formControlName="founderFiliere" required>
                    <option value="">Sélectionnez votre filière</option>
                    <option value="Génie Informatique">Génie Informatique</option>
                    <option value="Génie Industriel">Génie Industriel</option>
                    <option value="Génie Électrique">Génie Électrique</option>
                    <option value="Management">Management</option>
                  </select>
                </div>
                <div class="form-actions">
                  <button type="submit" class="btn-submit" [disabled]="proposeForm.invalid || proposeSubmitting">
                    @if (proposeSubmitting) {
                      <i class="fas fa-spinner fa-spin"></i>
                      Envoi en cours...
                    } @else {
                      <i class="fas fa-rocket"></i>
                      Proposer le club
                    }
                  </button>
                  <button type="button" class="btn-cancel" (click)="closeProposeModal()">
                    <i class="fas fa-times"></i>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      --primary: #4A90E2;
      --secondary: #50C3C7;
      --accent: #4A90E2;
      --accent-dark: #50C3C7;
      --bg: #f8f9fa;
      --text: #333333;
      --muted: #666666;
      --border: rgba(74,144,226,0.2);
      --radius: 15px;
    }

    .student-dashboard {
      min-height: 100vh;
      background: var(--bg);
      font-family: 'Segoe UI', sans-serif;
      color: var(--text);
      overflow-x: hidden;
    }

    /* Compact Dashboard Header */
    .dashboard-header {
      background: linear-gradient(135deg, rgba(74,144,226,0.95) 0%, rgba(80,195,199,0.92) 50%, rgba(127,209,174,0.88) 100%);
      padding: 2rem 0;
      position: relative;
      overflow: hidden;
    }

    .dashboard-header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('/assets/university-bg.jpg') center/cover;
      opacity: 0.1;
      z-index: 0;
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      z-index: 1;
      gap: 2rem;
      flex-wrap: wrap;
    }

    .welcome-section {
      flex: 1;
      min-width: 300px;
    }

    .dashboard-title {
      font-size: 2rem;
      font-weight: 800;
      line-height: 1.2;
      margin-bottom: 0.5rem;
      color: #fff;
    }

    .welcome-text {
      display: block;
      font-size: 1.2rem;
      font-weight: 300;
      opacity: 0.9;
    }

    .brand-text {
      display: block;
      font-size: 2rem;
      font-weight: 800;
      background: linear-gradient(45deg, #fff, #ffb6c1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .dashboard-subtitle {
      font-size: 0.95rem;
      line-height: 1.5;
      color: rgba(255,255,255,0.85);
      margin: 0;
    }

    .stats-section {
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
    }

    .stat-card {
      background: rgba(255,255,255,0.15);
      padding: 1rem 1.5rem;
      border-radius: 12px;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.25);
      transition: transform 0.3s, box-shadow 0.3s;
      text-align: center;
      min-width: 100px;
    }

    .stat-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(0,0,0,0.15);
    }

    .stat-card .stat-number {
      display: block;
      font-size: 1.5rem;
      font-weight: 800;
      color: #fff;
      margin-bottom: 0.25rem;
    }

    .stat-card .stat-label {
      font-size: 0.8rem;
      color: rgba(255,255,255,0.8);
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 600;
    }

    /* Clubs Section */
    .clubs-section {
      padding: 3rem 2rem;
      background: white;
    }

    .section-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .section-title {
      font-size: 2rem;
      font-weight: 800;
      color: var(--text);
      margin-bottom: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
    }

    .section-title i {
      color: var(--primary);
      font-size: 1.5rem;
    }

    .section-subtitle {
      font-size: 1rem;
      color: var(--muted);
      line-height: 1.5;
    }

    .loading-container, .error-container {
      text-align: center;
      padding: 3rem 2rem;
    }

    .loading-spinner {
      font-size: 2.5rem;
      color: var(--primary);
      margin-bottom: 1rem;
    }

    .error-container {
      color: #dc3545;
    }

    .clubs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 1.5rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .club-card {
      background: var(--bg);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: 0 3px 15px rgba(0,0,0,0.08);
      border: 1px solid var(--border);
      transition: transform 0.3s, box-shadow 0.3s;
      animation: fadeInUp 0.6s ease-out both;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .club-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 10px 30px rgba(0,0,0,0.12);
    }

    .club-image {
      position: relative;
      height: 160px;
      overflow: hidden;
    }

    .club-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s;
    }

    .club-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(74,144,226,0.8), rgba(80,195,199,0.8));
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.3s;
    }

    .club-card:hover .club-overlay {
      opacity: 1;
    }

    .club-card:hover .club-image img {
      transform: scale(1.05);
    }

    .overlay-content {
      text-align: center;
      color: white;
    }

    .overlay-content i {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
    }

    .overlay-content span {
      font-weight: 600;
      font-size: 0.85rem;
    }

    .club-content {
      padding: 1.25rem;
    }

    .club-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.75rem;
    }

    .club-name {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 0.25rem;
    }

    .club-status {
      padding: 0.2rem 0.6rem;
      border-radius: 15px;
      font-size: 0.75rem;
      font-weight: 600;
      background: #f8f9fa;
      color: var(--muted);
    }

    .club-status.active {
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
    }

    .club-description {
      color: var(--muted);
      line-height: 1.5;
      margin-bottom: 0.75rem;
      font-size: 0.9rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .club-stats {
      display: flex;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .club-stat {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      color: var(--muted);
      font-size: 0.85rem;
    }

    .club-stat i {
      color: var(--primary);
      font-size: 0.9rem;
    }

    .club-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-discover, .btn-join {
      flex: 1;
      padding: 0.6rem 0.8rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.85rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      transition: all 0.3s;
      border: none;
      text-decoration: none;
    }

    .btn-discover {
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
    }

    .btn-discover:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 15px rgba(74,144,226,0.25);
    }

    .btn-join {
      background: rgba(255,255,255,0.15);
      color: var(--primary);
      border: 2px solid var(--primary);
    }

    .btn-join:hover {
      background: var(--primary);
      color: white;
      transform: translateY(-2px);
    }

    .empty-state {
      text-align: center;
      padding: 3rem 2rem;
      color: var(--muted);
    }

    .empty-state i {
      font-size: 3rem;
      color: var(--primary);
      margin-bottom: 0.75rem;
    }

    .empty-state h3 {
      font-size: 1.3rem;
      margin-bottom: 0.5rem;
      color: var(--text);
    }

    /* Responsive */
    @media (max-width: 768px) {
      .header-content {
        flex-direction: column;
        gap: 1.5rem;
        text-align: center;
        padding: 1.5rem 1rem;
      }

      .dashboard-title {
        font-size: 1.5rem;
      }

      .welcome-text {
        font-size: 1rem;
      }

      .brand-text {
        font-size: 1.5rem;
      }

      .stats-section {
        justify-content: center;
        gap: 1rem;
      }

      .stat-card {
        padding: 0.75rem 1rem;
        min-width: 80px;
      }

      .stat-card .stat-number {
        font-size: 1.2rem;
      }

      .stat-card .stat-label {
        font-size: 0.7rem;
      }

      .clubs-section {
        padding: 2rem 1rem;
      }

      .section-title {
        font-size: 1.5rem;
      }

      .clubs-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .club-actions {
        flex-direction: column;
      }

      .club-image {
        height: 140px;
      }
    }

    /* Actions Section */
    .actions-section {
      padding: 3rem 2rem;
      background: #f8f9fa;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .action-card {
      background: white;
      border-radius: 20px;
      padding: 2rem;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      border: 1px solid rgba(0,0,0,0.05);
      transition: transform 0.3s, box-shadow 0.3s;
    }

    .action-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 30px rgba(0,0,0,0.12);
    }

    .action-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .action-header i {
      font-size: 2rem;
      color: var(--primary);
    }

    .action-header h3 {
      font-size: 1.5rem;
      color: #333;
      font-weight: 700;
      margin: 0;
    }

    .action-card > p {
      color: #666;
      line-height: 1.6;
      margin-bottom: 1.5rem;
    }

    /* Forms */
    .join-form, .propose-form {
      display: grid;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group label {
      font-weight: 600;
      color: #333;
      font-size: 0.9rem;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      padding: 1rem;
      border: 2px solid #e9ecef;
      border-radius: 10px;
      font-size: 1rem;
      transition: border-color 0.3s;
      font-family: inherit;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: var(--primary);
    }

    .form-group textarea {
      resize: vertical;
      min-height: 100px;
    }

    .btn-submit {
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
      border: none;
      padding: 1rem 2rem;
      border-radius: 10px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: all 0.3s;
      font-size: 1rem;
    }

    .btn-submit:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(74,144,226,0.3);
    }

    .btn-submit:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .btn-cancel {
      background: #6c757d;
      color: white;
      border: none;
      padding: 1rem 2rem;
      border-radius: 10px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: all 0.3s;
      font-size: 1rem;
    }

    .btn-cancel:hover {
      background: #5a6268;
      transform: translateY(-2px);
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }

    /* Modales */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
      backdrop-filter: blur(5px);
    }

    .modal-content {
      background: white;
      border-radius: 20px;
      max-width: 600px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      animation: modalSlideIn 0.3s ease-out;
    }

    @keyframes modalSlideIn {
      from {
        opacity: 0;
        transform: translateY(-50px) scale(0.9);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 2rem 1rem;
      border-bottom: 1px solid #e9ecef;
    }

    .modal-header h3 {
      font-size: 1.5rem;
      font-weight: 700;
      color: #333;
      margin: 0;
    }

    .modal-close {
      background: none;
      border: none;
      font-size: 1.5rem;
      color: #666;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s;
    }

    .modal-close:hover {
      background: #f8f9fa;
      color: #333;
      transform: rotate(90deg);
    }

    .modal-body {
      padding: 2rem;
    }

    @media (max-width: 768px) {
      .actions-section {
        padding: 2rem 1rem;
      }

      .actions-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }

      .form-actions {
        flex-direction: column;
      }

      .modal-overlay {
        padding: 1rem;
      }

      .modal-content {
        margin: 1rem;
        max-height: 95vh;
      }

      .modal-header {
        padding: 1.5rem 1.5rem 1rem;
      }

      .modal-body {
        padding: 1.5rem;
      }
    }
  `]
})
export class StudentDashboardComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly clubService = inject(ClubService);
  private readonly fb = inject(FormBuilder);
  private readonly joinRequestService = inject(MockClubJoinRequestService); // Utiliser le mock pour tester
  readonly auth = inject(AuthService);

  clubs: ClubResponse[] = [];
  loading = true;
  error = '';
  totalMembers = 0;
  totalEvents = 0;

  // Form states
  showJoinModal = false;
  showProposeModal = false;
  joinSubmitting = false;
  proposeSubmitting = false;

  // Forms
  joinForm = this.fb.group({
    clubId: ['', Validators.required],
    studentName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    filiere: ['', Validators.required],
    motivation: ['', Validators.required]
  });

  proposeForm = this.fb.group({
    clubName: ['', Validators.required],
    category: ['', Validators.required],
    description: ['', Validators.required],
    objectives: ['', Validators.required],
    requiredSkills: ['', Validators.required],
    founderName: ['', Validators.required],
    founderEmail: ['', [Validators.required, Validators.email]],
    founderFiliere: ['', Validators.required]
  });

  ngOnInit(): void {
    this.loadClubs();
  }

  loadClubs(): void {
    this.loading = true;
    this.error = '';

    this.clubService.getAll('ACTIVE').subscribe({
      next: (clubs) => {
        this.clubs = clubs || [];
        this.enrichClubData();
        this.calculateStats();
        this.loading = false;
      },
      error: (e) => {
        console.error('Error loading clubs:', e);
        this.error = 'Erreur lors du chargement des clubs';
        this.loading = false;
      }
    });
  }

  enrichClubData(): void {
    this.clubs.forEach(club => {
      // Personnaliser les descriptions et activités selon le nom du club
      switch(club.name?.toLowerCase()) {
        case 'webest':
          club.description = 'WebEST est le club de développement web et de technologies numériques de l\'ESTN. Nous formons les étudiants aux dernières technologies web, organisons des hackathons et créons des projets innovants.';
          club.objectif = 'Former les étudiants au développement web et promouvoir l\'innovation numérique';
          club.activities = [
            'Ateliers de programmation web',
            'Hackathons et compétitions de code',
            'Formation en frameworks modernes',
            'Projets web pour la communauté',
            'Workshops sur les nouvelles technologies'
          ];
          club.galleryImages = [
            { url: '/assets/webest-gallery1.jpg', alt: 'Hackathon WebEST' },
            { url: '/assets/webest-gallery2.jpg', alt: 'Atelier de programmation' },
            { url: '/assets/webest-gallery3.jpg', alt: 'Projet web réalisé' },
            { url: '/assets/webest-gallery4.jpg', alt: 'Formation React' }
          ];
          club.videos = [
            {
              title: 'Hackathon WebEST 2024',
              description: 'Compétition intensive de 48h de développement web',
              thumbnail: '/assets/webest-video1.jpg',
              url: 'https://example.com/webest-hackathon'
            },
            {
              title: 'Workshop JavaScript Avancé',
              description: 'Formation sur les concepts avancés de JavaScript',
              thumbnail: '/assets/webest-video2.jpg',
              url: 'https://example.com/webest-js-workshop'
            }
          ];
          break;

        case 'enactus':
          club.description = 'Enactus ESTN est un club entrepreneurial qui transforme les idées en projets sociaux durables. Nous croyons au pouvoir de l\'entrepreneuriat pour créer un impact positif dans notre société.';
          club.objectif = 'Promouvoir l\'entrepreneuriat social et développer des projets à impact positif';
          club.activities = [
            'Développement de projets sociaux',
            'Compétitions entrepreneuriales',
            'Formation en business plan',
            'Incubation de startups étudiantes',
            'Actions communautaires'
          ];
          club.galleryImages = [
            { url: '/assets/enactus-gallery1.jpg', alt: 'Projet social Enactus' },
            { url: '/assets/enactus-gallery2.jpg', alt: 'Compétition entrepreneuriale' },
            { url: '/assets/enactus-gallery3.jpg', alt: 'Atelier business plan' },
            { url: '/assets/enactus-gallery4.jpg', alt: 'Remise de prix' }
          ];
          club.videos = [
            {
              title: 'Présentation des projets Enactus',
              description: 'Découvrez nos projets sociaux innovants',
              thumbnail: '/assets/enactus-video1.jpg',
              url: 'https://example.com/enactus-projects'
            },
            {
              title: 'Compétition Nationale Enactus',
              description: 'Notre participation à la compétition nationale',
              thumbnail: '/assets/enactus-video2.jpg',
              url: 'https://example.com/enactus-competition'
            }
          ];
          break;

        case 'feysa':
          club.description = 'FEYSA Club est dédié à la formation et au développement des compétences des étudiants. Nous organisons des séminaires, des ateliers et des conférences pour préparer les étudiants à leur carrière professionnelle.';
          club.objectif = 'Développer les compétences professionnelles et personnelles des étudiants';
          club.activities = [
            'Ateliers de développement personnel',
            'Séminaires professionnels',
            'Simulation d\'entretiens',
            'Formation en communication',
            'Coaching de carrière'
          ];
          club.galleryImages = [
            { url: '/assets/feysa-gallery1.jpg', alt: 'Séminaire FEYSA' },
            { url: '/assets/feysa-gallery2.jpg', alt: 'Atelier de communication' },
            { url: '/assets/feysa-gallery3.jpg', alt: 'Session de coaching' },
            { url: '/assets/feysa-gallery4.jpg', alt: 'Remise des certificats' }
          ];
          club.videos = [
            {
              title: 'Séminaire Annuel FEYSA',
              description: 'Journée de formation intensive',
              thumbnail: '/assets/feysa-video1.jpg',
              url: 'https://example.com/feysa-seminar'
            },
            {
              title: 'Atelier Leadership',
              description: 'Développement des compétences de leadership',
              thumbnail: '/assets/feysa-video2.jpg',
              url: 'https://example.com/feysa-leadership'
            }
          ];
          break;

        case 'elite':
          club.description = 'ELITE Club est le club d\'excellence académique et professionnelle de l\'ESTN. Nous visons à créer une communauté d\'étudiants exceptionnels qui excellent dans leurs domaines respectifs.';
          club.objectif = 'Promouvoir l\'excellence académique et professionnelle';
          club.activities = [
            'Tutorat entre étudiants',
            'Préparation aux concours',
            'Conférences avec des experts',
            'Projets de recherche',
            'Développement de compétences avancées'
          ];
          club.galleryImages = [
            { url: '/assets/elite-gallery1.jpg', alt: 'Session de tutorat ELITE' },
            { url: '/assets/elite-gallery2.jpg', alt: 'Conférence d\'expert' },
            { url: '/assets/elite-gallery3.jpg', alt: 'Projet de recherche' },
            { url: '/assets/elite-gallery4.jpg', alt: 'Cérémonie de remise' }
          ];
          club.videos = [
            {
              title: 'Conférence Excellence Académique',
              description: 'Intervention d\'un expert de renommée',
              thumbnail: '/assets/elite-video1.jpg',
              url: 'https://example.com/elite-conference'
            },
            {
              title: 'Programme de Tutorat',
              description: 'Découvrez notre programme d\'aide académique',
              thumbnail: '/assets/elite-video2.jpg',
              url: 'https://example.com/elite-tutoring'
            }
          ];
          break;

        case 'sports':
          club.description = 'ESTN Sports Club est le club sportif de l\'école, promouvant la santé, le bien-être et l\'esprit d\'équipe à travers diverses activités sportives et compétitions.';
          club.objectif = 'Promouvoir le sport et le bien-être chez les étudiants';
          club.activities = [
            'Tournois sportifs inter-écoles',
            'Entraînements réguliers',
            'Événements sportifs annuels',
            'Formation en fitness',
            'Activités de plein air'
          ];
          club.galleryImages = [
            { url: '/assets/sports-gallery1.jpg', alt: 'Tournoi de football' },
            { url: '/assets/sports-gallery2.jpg', alt: 'Compétition de basketball' },
            { url: '/assets/sports-gallery3.jpg', alt: 'Session d\'entraînement' },
            { url: '/assets/sports-gallery4.jpg', alt: 'Cérémonie de victoire' }
          ];
          club.videos = [
            {
              title: 'Tournoi Annuel ESTN Sports',
              description: 'Compétition intense entre les écoles',
              thumbnail: '/assets/sports-video1.jpg',
              url: 'https://example.com/sports-tournament'
            },
            {
              title: 'Championnat Universitaire',
              description: 'Notre participation au championnat régional',
              thumbnail: '/assets/sports-video2.jpg',
              url: 'https://example.com/sports-championship'
            }
          ];
          break;

        default:
          // Description générique pour les autres clubs
          club.description = club.description || 'Club dynamique de l\'ESTN offrant de nombreuses opportunités de développement personnel et professionnel.';
          club.objectif = club.objectif || 'Promouvoir le développement des étudiants';
          club.activities = club.activities || [
            'Organisation d\'événements mensuels',
            'Ateliers de développement personnel',
            'Projets communautaires',
            'Sorties culturelles',
            'Compétitions inter-clubs'
          ];
          club.galleryImages = club.galleryImages || [
            { url: '/assets/gallery1.jpg', alt: 'Événement 1' },
            { url: '/assets/gallery2.jpg', alt: 'Événement 2' },
            { url: '/assets/gallery3.jpg', alt: 'Événement 3' },
            { url: '/assets/gallery4.jpg', alt: 'Événement 4' }
          ];
          club.videos = club.videos || [
            {
              title: 'Festival Annuel 2024',
              description: 'Retour sur notre plus grand événement',
              thumbnail: '/assets/video1.jpg',
              url: 'https://example.com/video1'
            }
          ];
          break;
      }
    });
  }

  calculateStats(): void {
    this.totalMembers = this.clubs.reduce((sum, club) => sum + (club.memberCount || 0), 0);
    this.totalEvents = this.clubs.reduce((sum, club) => sum + (club.upcomingEvents || 0), 0);
  }

  discoverClub(club: ClubResponse): void {
    this.router.navigate(['/clubs', club.id]);
  }

  joinClub(club: ClubResponse): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.clubService.joinClub(club.id).subscribe({
      next: () => {
        alert(`Vous avez rejoint ${club.name} avec succès !`);
        this.loadClubs(); // Refresh the clubs list
      },
      error: (e) => {
        console.error('Error joining club:', e);
        alert(e.error?.message || 'Erreur lors de la demande d\'adhésion');
      }
    });
  }

  // Form methods
  openJoinModal(): void {
    this.showJoinModal = true;
  }

  closeJoinModal(): void {
    this.showJoinModal = false;
    this.joinForm.reset();
  }

  openProposeModal(): void {
    this.showProposeModal = true;
  }

  closeProposeModal(): void {
    this.showProposeModal = false;
    this.proposeForm.reset();
  }

  submitJoinRequest(): void {
    if (this.joinForm.invalid) return;

    this.joinSubmitting = true;
    const formData = this.joinForm.value;
    
    // Récupérer le nom du club sélectionné
    const selectedClub = this.clubs.find(c => c.id === Number(formData.clubId));
    
    // Créer la demande d'intégration
    const joinRequest: CreateClubJoinRequest = {
      clubId: Number(formData.clubId),
      studentName: formData.studentName || '',
      email: formData.email || '',
      filiere: formData.filiere || '',
      motivation: formData.motivation || ''
    };

    this.joinRequestService.createJoinRequest(joinRequest).subscribe({
      next: () => {
        alert(`Votre demande pour rejoindre ${selectedClub?.name} a été envoyée avec succès ! Elle sera examinée par notre équipe RH.`);
        this.closeJoinModal();
        this.joinSubmitting = false;
      },
      error: (e) => {
        console.error('Error submitting join request:', e);
        alert(e.error?.message || 'Erreur lors de l\'envoi de la demande');
        this.joinSubmitting = false;
      }
    });
  }

  submitNewProposal(): void {
    if (this.proposeForm.invalid) return;

    this.proposeSubmitting = true;
    const formData = this.proposeForm.value;

    // Appeler le service pour proposer un club (à implémenter)
    console.log('Club proposal submitted:', formData);
    alert('Votre proposition de club a été envoyée avec succès ! Elle sera examinée par notre équipe.');
    this.closeProposeModal();
    this.proposeSubmitting = false;
  }
}
