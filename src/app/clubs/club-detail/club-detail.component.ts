import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

interface ClubMember {
  id: number;
  name: string;
  role: string;
  filiere: string;
  avatar?: string;
  email: string;
}

interface ClubActivity {
  id: number;
  title: string;
  description: string;
  date: string;
  images: string[];
  videos: string[];
  participants: number;
  comments: ActivityComment[];
}

interface ActivityComment {
  id: number;
  studentName: string;
  filiere: string;
  rating: number;
  comment: string;
  date: string;
}

interface JoinRequest {
  studentName: string;
  email: string;
  filiere: string;
  motivation: string;
}

interface NewClubProposal {
  clubName: string;
  description: string;
  category: string;
  objectives: string;
  requiredSkills: string;
  founderName: string;
  founderEmail: string;
  founderFiliere: string;
}

@Component({
  selector: 'app-club-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <div class="club-detail-page">
      @if (loading) {
        <div class="loading-state">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Chargement des détails du club...</p>
        </div>
      }

      @if (error) {
        <div class="error-state">
          <i class="fas fa-exclamation-circle"></i>
          <p>{{ error }}</p>
          <button (click)="goBack()" class="btn-back">Retour</button>
        </div>
      }

      @if (!loading && !error && club) {
        <!-- Header avec logo et informations principales -->
        <section class="club-header">
          <div class="container">
            <div class="header-content">
              <div class="club-logo-section">
                <div class="club-logo">
                  <img [src]="club.logoUrl || '/assets/club-logo.png'" [alt]="club.name" />
                </div>
              </div>
              <div class="club-info-section">
                <h1 class="club-name">{{ club.name }}</h1>
                <div class="club-badges">
                  <span class="badge category">{{ club.category || 'Club' }}</span>
                  <span class="badge status" [class.active]="club.isActive">
                    {{ club.isActive ? 'Actif' : 'Inactif' }}
                  </span>
                </div>
              </div>
              <div class="header-actions">
                <button class="btn-discover" (click)="scrollToSection('presentation')">
                  <i class="fas fa-compass"></i>
                  Découvrir plus
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Section Présentation -->
        <section id="presentation" class="presentation-section">
          <div class="container">
            <div class="section-header">
              <h2>Présentation du Club</h2>
              <div class="section-line"></div>
            </div>
            <div class="presentation-content">
              <div class="presentation-text">
                <h3>Qu'est-ce que {{ club.name }} ?</h3>
                <p class="club-description">
                  {{ club.description || 'Ce club est une plateforme dynamique qui permet aux étudiants de développer leurs compétences et de partager leurs passions.' }}
                </p>
                <div class="creation-info">
                  <h4>Historique et Création</h4>
                  <p>
                    Fondé par des passionnés, ce club a été créé avec pour objectif de 
                    promouvoir l'excellence académique et professionnelle. Depuis sa création, il a su rassembler 
                    des étudiants motivés et talentueux autour de projets innovants.
                  </p>
                  <div class="creation-details">
                    <div class="detail-item">
                      <i class="fas fa-calendar"></i>
                      <span>Créé le {{ formatDate(club.createdAt) }}</span>
                    </div>
                    <div class="detail-item">
                      <i class="fas fa-users"></i>
                      <span>{{ club.memberCount || 0 }} membres actifs</span>
                    </div>
                    <div class="detail-item">
                      <i class="fas fa-bullseye"></i>
                      <span>{{ club.category || 'Développement personnel' }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Section Membres -->
        <section id="members" class="members-section">
          <div class="container">
            <div class="section-header">
              <h2>Membres du Club</h2>
              <div class="section-line"></div>
            </div>
            <div class="members-grid">
              @for (member of clubMembers; track member.id) {
                <div class="member-card">
                  <div class="member-avatar">
                    <img [src]="member.avatar || '/assets/default-avatar.png'" [alt]="member.name" />
                  </div>
                  <div class="member-info">
                    <h4>{{ member.name }}</h4>
                    <p class="member-role">{{ member.role }}</p>
                    <p class="member-filiere">
                      <i class="fas fa-graduation-cap"></i>
                      {{ member.filiere }}
                    </p>
                    <a href="mailto:{{ member.email }}" class="member-contact">
                      <i class="fas fa-envelope"></i>
                      Contacter
                    </a>
                  </div>
                </div>
              }
            </div>
          </div>
        </section>

        <!-- Section Activités -->
        <section id="activities" class="activities-section">
          <div class="container">
            <div class="section-header">
              <h2>Activités Organisées</h2>
              <div class="section-line"></div>
            </div>
            <div class="activities-grid">
              @for (activity of clubActivities; track activity.id) {
                <div class="activity-card">
                  <div class="activity-header">
                    <h3>{{ activity.title }}</h3>
                    <span class="activity-date">
                      <i class="fas fa-calendar"></i>
                      {{ formatDate(activity.date) }}
                    </span>
                  </div>
                  <div class="activity-description">
                    <p>{{ activity.description }}</p>
                  </div>
                  
                  <!-- Galerie médias -->
                  @if (activity.images.length > 0 || activity.videos.length > 0) {
                    <div class="activity-media">
                      <h4>Galerie</h4>
                      <div class="media-grid">
                        @for (image of activity.images; track image) {
                          <div class="media-item image-item" (click)="openImageModal(image)">
                            <img [src]="image" [alt]="'Image de ' + activity.title" />
                          </div>
                        }
                        @for (video of activity.videos; track video) {
                          <div class="media-item video-item" (click)="openVideoModal(video)">
                            <div class="video-thumbnail">
                              <i class="fas fa-play"></i>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  }

                  <!-- Commentaires -->
                  <div class="activity-comments">
                    <h4>Commentaires des participants</h4>
                    <div class="comments-list">
                      @for (comment of activity.comments; track comment.id) {
                        <div class="comment">
                          <div class="comment-header">
                            <div class="comment-author">
                              <strong>{{ comment.studentName }}</strong>
                              <span class="comment-filiere">{{ comment.filiere }}</span>
                            </div>
                            <div class="comment-rating">
                              @for (star of [1,2,3,4,5]; track star) {
                                <i class="fas fa-star" [class.filled]="star <= comment.rating"></i>
                              }
                            </div>
                          </div>
                          <p class="comment-text">{{ comment.comment }}</p>
                          <span class="comment-date">{{ formatDate(comment.date) }}</span>
                        </div>
                      }
                    </div>
                  </div>

                  <div class="activity-footer">
                    <span class="participants-count">
                      <i class="fas fa-users"></i>
                      {{ activity.participants }} participants
                    </span>
                  </div>
                </div>
              }
            </div>
          </div>
        </section>

        
        <!-- Modales pour médias -->
        @if (selectedImage) {
          <div class="modal-overlay" (click)="closeImageModal()">
            <div class="image-modal" (click)="$event.stopPropagation()">
              <img [src]="selectedImage" alt="Image agrandie" />
              <button class="modal-close" (click)="closeImageModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
        }

        @if (selectedVideo) {
          <div class="modal-overlay" (click)="closeVideoModal()">
            <div class="video-modal" (click)="$event.stopPropagation()">
              <video [src]="selectedVideo" controls autoplay></video>
              <button class="modal-close" (click)="closeVideoModal()">
                <i class="fas fa-times"></i>
              </button>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .club-detail-page {
      font-family: 'Segoe UI', sans-serif;
      background: #f8f9fa;
      color: #333;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    /* Loading & Error States */
    .loading-state, .error-state {
      text-align: center;
      padding: 4rem 2rem;
      color: #666;
    }

    .loading-state i, .error-state i {
      font-size: 3rem;
      margin-bottom: 1rem;
      display: block;
    }

    .error-state {
      color: #dc3545;
    }

    .btn-back {
      padding: 0.75rem 1.5rem;
      background: #6c757d;
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s;
      margin-top: 1rem;
    }

    .btn-back:hover {
      background: #5a6268;
    }

    /* Header Section */
    .club-header {
      background: linear-gradient(135deg, #4A90E2 0%, #50C3C7 50%, #7FD1AE 100%);
      color: white;
      padding: 3rem 0;
      position: relative;
      overflow: hidden;
    }

    .club-header::before {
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
      display: grid;
      grid-template-columns: auto 1fr auto;
      align-items: center;
      gap: 3rem;
      position: relative;
      z-index: 1;
    }

    .club-logo {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      overflow: hidden;
      border: 4px solid rgba(255,255,255,0.3);
      background: rgba(255,255,255,0.1);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .club-logo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .club-name {
      font-size: 3rem;
      font-weight: 800;
      margin-bottom: 1rem;
      line-height: 1.1;
    }

    .club-badges {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .badge {
      padding: 0.5rem 1rem;
      border-radius: 25px;
      font-size: 0.9rem;
      font-weight: 600;
      backdrop-filter: blur(10px);
    }

    .badge.category {
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.3);
    }

    .badge.status {
      background: rgba(255,255,255,0.15);
      border: 1px solid rgba(255,255,255,0.2);
    }

    .badge.status.active {
      background: rgba(127,209,174,0.3);
      border-color: rgba(127,209,174,0.5);
    }

    .btn-discover {
      background: rgba(255,255,255,0.2);
      color: white;
      border: 2px solid rgba(255,255,255,0.3);
      padding: 1rem 2rem;
      border-radius: 50px;
      font-weight: 700;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s;
      backdrop-filter: blur(10px);
      font-size: 1rem;
    }

    .btn-discover:hover {
      background: rgba(255,255,255,0.3);
      transform: translateY(-2px);
    }

    /* Section Headers */
    .section-header {
      text-align: center;
      margin-bottom: 3rem;
    }

    .section-header h2 {
      font-size: 2.5rem;
      font-weight: 800;
      color: #4A90E2;
      margin-bottom: 1rem;
    }

    .section-line {
      width: 80px;
      height: 4px;
      background: linear-gradient(135deg, #4A90E2, #50C3C7);
      margin: 0 auto;
      border-radius: 2px;
    }

    /* Presentation Section */
    .presentation-section {
      padding: 5rem 0;
      background: white;
    }

    .presentation-content {
      max-width: 800px;
      margin: 0 auto;
    }

    .presentation-text h3 {
      font-size: 1.8rem;
      color: #333;
      margin-bottom: 1.5rem;
    }

    .club-description {
      font-size: 1.1rem;
      line-height: 1.8;
      color: #666;
      margin-bottom: 2rem;
    }

    .creation-info h4 {
      font-size: 1.4rem;
      color: #4A90E2;
      margin-bottom: 1rem;
    }

    .creation-info p {
      font-size: 1rem;
      line-height: 1.7;
      color: #666;
      margin-bottom: 1.5rem;
    }

    .creation-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
      margin-top: 2rem;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 10px;
      border-left: 4px solid #4A90E2;
    }

    .detail-item i {
      color: #4A90E2;
      font-size: 1.2rem;
    }

    /* Members Section */
    .members-section {
      padding: 5rem 0;
      background: #f8f9fa;
    }

    .members-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 2rem;
    }

    .member-card {
      background: white;
      border-radius: 15px;
      padding: 2rem;
      text-align: center;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      transition: transform 0.3s, box-shadow 0.3s;
    }

    .member-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 30px rgba(0,0,0,0.12);
    }

    .member-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      overflow: hidden;
      margin: 0 auto 1rem;
      border: 3px solid #4A90E2;
    }

    .member-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .member-card h4 {
      font-size: 1.2rem;
      color: #333;
      margin-bottom: 0.5rem;
    }

    .member-role {
      color: #4A90E2;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }

    .member-filiere {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .member-contact {
      color: #4A90E2;
      text-decoration: none;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      transition: color 0.3s;
    }

    .member-contact:hover {
      color: #357ABD;
    }

    /* Activities Section */
    .activities-section {
      padding: 5rem 0;
      background: white;
    }

    .activities-grid {
      display: grid;
      gap: 3rem;
    }

    .activity-card {
      background: #f8f9fa;
      border-radius: 20px;
      padding: 2.5rem;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
      border: 1px solid rgba(0,0,0,0.05);
    }

    .activity-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .activity-header h3 {
      font-size: 1.5rem;
      color: #333;
      font-weight: 700;
    }

    .activity-date {
      color: #666;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .activity-description p {
      color: #666;
      line-height: 1.7;
      margin-bottom: 2rem;
    }

    .activity-media h4 {
      font-size: 1.2rem;
      color: #4A90E2;
      margin-bottom: 1rem;
    }

    .media-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .media-item {
      border-radius: 10px;
      overflow: hidden;
      cursor: pointer;
      aspect-ratio: 1;
      position: relative;
      transition: transform 0.3s;
    }

    .media-item:hover {
      transform: scale(1.05);
    }

    .media-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .video-thumbnail {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #4A90E2, #50C3C7);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 2rem;
    }

    .activity-comments h4 {
      font-size: 1.2rem;
      color: #4A90E2;
      margin-bottom: 1.5rem;
    }

    .comments-list {
      display: grid;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .comment {
      background: white;
      padding: 1.5rem;
      border-radius: 10px;
      border-left: 4px solid #4A90E2;
    }

    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .comment-author {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .comment-author strong {
      color: #333;
    }

    .comment-filiere {
      color: #666;
      font-size: 0.85rem;
    }

    .comment-rating {
      display: flex;
      gap: 0.25rem;
    }

    .comment-rating i {
      color: #ddd;
      font-size: 0.9rem;
    }

    .comment-rating i.filled {
      color: #ffc107;
    }

    .comment-text {
      color: #666;
      line-height: 1.6;
      margin-bottom: 0.5rem;
    }

    .comment-date {
      color: #999;
      font-size: 0.8rem;
    }

    .activity-footer {
      padding-top: 1.5rem;
      border-top: 1px solid rgba(0,0,0,0.1);
    }

    .participants-count {
      color: #666;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    /* Actions Section */
    .actions-section {
      padding: 5rem 0;
      background: #f8f9fa;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 3rem;
    }

    .action-card {
      background: white;
      border-radius: 20px;
      padding: 2.5rem;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
      border: 1px solid rgba(0,0,0,0.05);
    }

    .action-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .action-header i {
      font-size: 2rem;
      color: #4A90E2;
    }

    .action-header h3 {
      font-size: 1.5rem;
      color: #333;
      font-weight: 700;
    }

    .action-card > p {
      color: #666;
      line-height: 1.6;
      margin-bottom: 2rem;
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
      border-color: #4A90E2;
    }

    .form-group textarea {
      resize: vertical;
      min-height: 100px;
    }

    .btn-submit {
      background: linear-gradient(135deg, #4A90E2, #50C3C7);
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

    /* Modals */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
    }

    .image-modal,
    .video-modal {
      position: relative;
      max-width: 90%;
      max-height: 90%;
    }

    .image-modal img {
      width: 100%;
      height: auto;
      border-radius: 10px;
    }

    .video-modal video {
      width: 100%;
      height: auto;
      border-radius: 10px;
    }

    .modal-close {
      position: absolute;
      top: -40px;
      right: 0;
      background: none;
      border: none;
      color: white;
      font-size: 2rem;
      cursor: pointer;
      padding: 0;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-close:hover {
      opacity: 0.8;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .container {
        padding: 0 1rem;
      }

      .header-content {
        grid-template-columns: 1fr;
        text-align: center;
        gap: 2rem;
      }

      .club-logo {
        margin: 0 auto;
      }

      .club-name {
        font-size: 2rem;
      }

      .btn-discover {
        margin: 0 auto;
      }

      .section-header h2 {
        font-size: 2rem;
      }

      .actions-grid {
        grid-template-columns: 1fr;
      }

      .activity-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .comment-header {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `]
})
export class ClubDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clubService = inject(ClubService);
  private readonly fb = inject(FormBuilder);

  club: ClubResponse | null = null;
  loading = true;
  error = '';

  // Données mockées pour la démonstration
  clubMembers: ClubMember[] = [];
  clubActivities: ClubActivity[] = [];
  selectedImage: string | null = null;
  selectedVideo: string | null = null;

  // Formulaires
  joinForm = this.fb.group({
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

  // États pour afficher/masquer les formulaires
  showJoinForm = false;
  showProposeForm = false;

  joinSubmitting = false;
  proposeSubmitting = false;

  ngOnInit(): void {
    this.loadClubDetails();
    this.loadMockData();
  }

  private loadClubDetails(): void {
    const clubId = this.route.snapshot.paramMap.get('id');
    
    if (!clubId) {
      this.error = 'ID du club non trouvé';
      this.loading = false;
      return;
    }

    const clubIdNumber = parseInt(clubId, 10);
    if (isNaN(clubIdNumber)) {
      this.error = 'ID du club invalide';
      this.loading = false;
      return;
    }

    this.clubService.getById(clubIdNumber).subscribe({
      next: (club) => {
        this.club = club;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading club details:', err);
        this.error = 'Erreur lors du chargement des détails du club';
        this.loading = false;
      }
    });
  }

  private loadMockData(): void {
    // Données mockées pour les membres
    this.clubMembers = [
      {
        id: 1,
        name: 'Mohammed Alami',
        role: 'Président',
        filiere: 'Génie Informatique',
        email: 'mohammed.alami@estn.ma',
        avatar: '/assets/avatar1.jpg'
      },
      {
        id: 2,
        name: 'Fatima Zahra',
        role: 'Vice-Présidente',
        filiere: 'Génie Industriel',
        email: 'fatima.zahra@estn.ma',
        avatar: '/assets/avatar2.jpg'
      },
      {
        id: 3,
        name: 'Youssef Bennani',
        role: 'Secrétaire',
        filiere: 'Management',
        email: 'youssef.bennani@estn.ma',
        avatar: '/assets/avatar3.jpg'
      },
      {
        id: 4,
        name: 'Amina Khattabi',
        role: 'Trésorière',
        filiere: 'Génie Électrique',
        email: 'amina.khattabi@estn.ma',
        avatar: '/assets/avatar4.jpg'
      }
    ];

    // Données mockées pour les activités
    this.clubActivities = [
      {
        id: 1,
        title: 'Atelier de Programmation Web',
        description: 'Un atelier intensif sur les dernières technologies web incluant HTML5, CSS3, JavaScript moderne et frameworks comme Angular et React. Les participants ont développé des projets pratiques.',
        date: '2024-03-15',
        images: [
          '/assets/web-workshop1.jpg',
          '/assets/web-workshop2.jpg',
          '/assets/web-workshop3.jpg'
        ],
        videos: ['/assets/web-workshop-video.mp4'],
        participants: 25,
        comments: [
          {
            id: 1,
            studentName: 'Karim El Idrissi',
            filiere: 'Génie Informatique',
            rating: 5,
            comment: 'Excellent atelier! J\'ai beaucoup appris sur les frameworks modernes. Le formateur était très compétent.',
            date: '2024-03-16'
          },
          {
            id: 2,
            studentName: 'Sara Ouhadi',
            filiere: 'Génie Industriel',
            rating: 4,
            comment: 'Très bien organisé, mais j\'aurais aimé avoir plus de temps pratique. Globalement très satisfait!',
            date: '2024-03-16'
          }
        ]
      },
      {
        id: 2,
        title: 'Compétition de Robotique',
        description: 'Une compétition inter-clubs de robotique où les équipes ont dû concevoir et programmer des robots autonomes pour accomplir des tâches complexes. Événement très animé!',
        date: '2024-02-28',
        images: [
          '/assets/robotics1.jpg',
          '/assets/robotics2.jpg',
          '/assets/robotics3.jpg',
          '/assets/robotics4.jpg'
        ],
        videos: [],
        participants: 40,
        comments: [
          {
            id: 3,
            studentName: 'Omar Tazi',
            filiere: 'Génie Électrique',
            rating: 5,
            comment: 'Compétition incroyable! L\'ambiance était excellente et les défis techniques très intéressants.',
            date: '2024-03-01'
          },
          {
            id: 4,
            studentName: 'Leila Bensalem',
            filiere: 'Management',
            rating: 5,
            comment: 'Même si je ne suis pas technique, j\'ai adoré participer à l\'organisation. Super expérience!',
            date: '2024-03-01'
          }
        ]
      }
    ];
  }

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  openImageModal(imageUrl: string): void {
    this.selectedImage = imageUrl;
  }

  closeImageModal(): void {
    this.selectedImage = null;
  }

  openVideoModal(videoUrl: string): void {
    this.selectedVideo = videoUrl;
  }

  closeVideoModal(): void {
    this.selectedVideo = null;
  }

  submitJoinRequest(): void {
    if (this.joinForm.invalid) return;

    this.joinSubmitting = true;
    
    // Simuler l'envoi de la demande
    setTimeout(() => {
      const formData = this.joinForm.value;
      console.log('Demande d\'intégration envoyée:', formData);
      
      // Simuler l'envoi d'email au président du club
      const emailSubject = `Demande d'intégration - ${formData.studentName}`;
      const emailBody = `
        Nom: ${formData.studentName}
        Email: ${formData.email}
        Filière: ${formData.filiere}
        Motivation: ${formData.motivation}
        
        Cette demande a été soumise via la plateforme ESTudeNtClubs.
      `;
      
      // Dans un vrai système, cela enverrait un email au président
      window.location.href = `mailto:president@club.ma?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
      
      alert('Votre demande d\'intégration a été envoyée au président du club!');
      this.joinForm.reset();
      this.joinSubmitting = false;
    }, 1500);
  }

  submitNewProposal(): void {
    if (this.proposeForm.invalid) return;

    this.proposeSubmitting = true;
    
    // Simuler l'envoi de la proposition
    setTimeout(() => {
      const formData = this.proposeForm.value;
      console.log('Proposition de club envoyée:', formData);
      
      // Simuler l'envoi d'email à l'administrateur
      const emailSubject = `Proposition de nouveau club - ${formData.clubName}`;
      const emailBody = `
        Nom du club proposé: ${formData.clubName}
        Catégorie: ${formData.category}
        Description: ${formData.description}
        Objectifs: ${formData.objectives}
        Compétences requises: ${formData.requiredSkills}
        
        Proposé par:
        Nom: ${formData.founderName}
        Email: ${formData.founderEmail}
        Filière: ${formData.founderFiliere}
        
        Cette proposition a été soumise via la plateforme ESTudeNtClubs.
      `;
      
      // Dans un vrai système, cela enverrait un email à l'administrateur
      window.location.href = `mailto:admin@estn.ma?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
      
      alert('Votre proposition de club a été envoyée à l\'administrateur pour validation!');
      this.proposeForm.reset();
      this.proposeSubmitting = false;
    }, 1500);
  }

  cancelJoinForm(): void {
    this.showJoinForm = false;
    this.joinForm.reset();
  }

  cancelNewProposal(): void {
    this.showProposeForm = false;
    this.proposeForm.reset();
  }

  goBack(): void {
    this.router.navigate(['/clubs']);
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  }
}
