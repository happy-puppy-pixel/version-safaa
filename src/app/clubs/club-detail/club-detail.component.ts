import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MediaPostService, MediaPost } from '../../core/services/media-post.service';
import { VideoService, VideoResponse } from '../../core/services/video.service';
import { RealisationService, Realisation } from '../../core/services/realisation.service';

interface ClubMember {
  id: number;
  name: string;
  role: string;
  filiere: string;
  avatar?: string;
  email: string;
  rating?: number;
  joinedDate?: string;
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
                  <img [src]="getClubImage(club.name)" [alt]="club.name" />
                </div>
              </div>
              <div class="club-info-section">
                <h1 class="club-name">{{ club.name }}</h1>
                <div class="club-badges">
                  <span class="badge category">{{ club.category || 'Club Étudiant' }}</span>
                  <span class="badge status" [class.active]="club.isActive">
                    {{ club.isActive ? 'Actif' : 'Inactif' }}
                  </span>
                </div>
                <p class="club-tagline">{{ getClubTagline() }}</p>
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
              <p>{{ getPresentationSubtitle() }}</p>
            </div>
            
            <!-- Présentation générale -->
            <div class="presentation-grid">
              <div class="presentation-text fade-in">
                <h3>Qu'est-ce que {{ club.name }} ?</h3>
                <p class="club-description">
                  {{ getClubDescription() }}
                </p>
                <div class="key-points">
                  @for (point of getClubKeyPoints(); track point) {
                    <div class="point-item">
                      <i [class]="point.icon"></i>
                      <span>{{ point.text }}</span>
                    </div>
                  }
                </div>
              </div>
              <div class="presentation-visual fade-in">
                <div class="visual-card">
                  <div class="visual-video">
                    @if (hasClubVideo()) {
                      <video 
                        [src]="getClubVideoUrl()" 
                        autoplay 
                        muted 
                        loop 
                        playsinline
                        [poster]="getClubPosterUrl()"
                        [title]="club.name + ' Introduction Video'">
                        Votre navigateur ne supporte pas la lecture de vidéo.
                      </video>
                    } @else {
                      <img [src]="getClubPosterUrl()" [alt]="club.name + ' Activities'" />
                    }
                  </div>
                  <div class="visual-overlay">
                    <div class="stats">
                      <div class="stat">
                        <span class="number">{{ getMemberCount() }}+</span>
                        <span class="label">Membres</span>
                      </div>
                      <div class="stat">
                        <span class="number">{{ getProjectCount() }}+</span>
                        <span class="label">Projets</span>
                      </div>
                      <div class="stat">
                        <span class="number">{{ getEventCount() }}+</span>
                        <span class="label">Événements</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Section Historique -->
        <section class="history-section">
          <div class="container">
            <div class="history-grid">
              <div class="history-content fade-in">
                <h3>Historique et Création</h3>
                <p>
                  {{ getClubHistory() }}
                </p>
                <div class="timeline">
                  @for (milestone of getClubTimeline(); track milestone.year) {
                    <div class="timeline-item">
                      <div class="year">{{ milestone.year }}</div>
                      <div class="event">{{ milestone.event }}</div>
                    </div>
                  }
                </div>
              </div>
              <div class="history-visual fade-in">
                <div class="location-card">
                  <div class="location-header">
                    <i class="fas fa-map-marker-alt"></i>
                    <h4>Notre Localisation</h4>
                  </div>
                  <div class="location-info">
                    <p><strong>{{ getClubLocation() }}</strong></p>
                    <p>{{ getClubAddress() }}</p>
                    <p>{{ getClubDetails() }}</p>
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
        <section class="activities-showcase">
          <div class="container">
            <div class="section-header">
              <h2>Nos Activités Principales</h2>
              <div class="section-line"></div>
            </div>
            <div class="activities-showcase-grid">
              @for (activity of getClubActivities(); track activity.title) {
                <div class="activity-item fade-in">
                  <div class="activity-image">
                    <img [src]="activity.image" [alt]="activity.title" />
                    <div class="activity-overlay">
                      <h4>{{ activity.title }}</h4>
                      <p>{{ activity.description }}</p>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        </section>

        <!-- Section Missions -->
        <section class="missions-section">
          <div class="container">
            <div class="section-header">
              <h2>Missions et Objectifs</h2>
              <div class="section-line"></div>
            </div>
            <div class="missions-grid">
              @for (mission of getClubMissions(); track mission.title) {
                <div class="mission-card fade-in">
                  <div class="mission-icon">
                    <i [class]="mission.icon"></i>
                  </div>
                  <h4>{{ mission.title }}</h4>
                  <p>{{ mission.description }}</p>
                </div>
              }
            </div>
          </div>
        </section>

        <!-- Section Activités -->
        <section id="activities" class="activities-section">
          <div class="container">
            <div class="section-header">
              <h2>Nos Réalisations</h2>
              <div class="section-line"></div>
            </div>
            <div class="activities-grid">
              @for (activity of getClubActivities(); track activity.title) {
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
                  
                  <!-- Image principale de l'événement -->
                  <div class="activity-main-image">
                    <img [src]="activity.image" [alt]="activity.title" />
                  </div>
                  
                  <!-- Galerie médias -->
                  @if (activity.images.length > 0 || activity.videos.length > 0) {
                    <div class="activity-media">
                      <h4>
                        <i class="fas fa-images"></i>
                        Galerie Média
                      </h4>
                      <div class="media-grid">
                        @for (image of activity.images; track image) {
                          <div class="media-item image-item" (click)="openImageModal(image)">
                            <img [src]="image" [alt]="'Image de ' + activity.title" />
                            <div class="media-overlay">
                              <i class="fas fa-search-plus"></i>
                            </div>
                          </div>
                        }
                        @for (video of activity.videos; track video) {
                          <div class="media-item video-item" (click)="openVideoModal(video)">
                            <img [src]="'/assets/video-thumb.jpg'" [alt]="'Vidéo de ' + activity.title" />
                            <div class="video-overlay">
                              <i class="fas fa-play-circle"></i>
                            </div>
                          </div>
                        }
                      </div>
                    </div>
                  }

                  <!-- Statistiques de l'événement -->
                  <div class="activity-stats">
                    <div class="stat-item">
                      <i class="fas fa-users"></i>
                      <span>{{ activity.participants }} participants</span>
                    </div>
                    @if (activity.images.length > 0) {
                      <div class="stat-item">
                        <i class="fas fa-camera"></i>
                        <span>{{ activity.images.length }} photos</span>
                      </div>
                    }
                    @if (activity.videos.length > 0) {
                      <div class="stat-item">
                        <i class="fas fa-video"></i>
                        <span>{{ activity.videos.length }} vidéos</span>
                      </div>
                    }
                  </div>

                  <!-- Commentaires des participants -->
                  @if (activity.comments.length > 0) {
                    <div class="activity-comments">
                      <div class="comments-header">
                        <h4>
                          <i class="fas fa-comments"></i>
                          Avis des Participants ({{ activity.comments.length }})
                        </h4>
                        <button class="btn-toggle-comments" (click)="toggleComments(activity.title)">
                          <i class="fas" [class.fa-chevron-down]="!areCommentsVisible(activity.title)" [class.fa-chevron-up]="areCommentsVisible(activity.title)"></i>
                          {{ areCommentsVisible(activity.title) ? 'Masquer les avis' : 'Afficher les avis' }}
                        </button>
                      </div>
                      
                      @if (areCommentsVisible(activity.title)) {
                        <div class="comments-list">
                          @for (comment of activity.comments; track comment.id) {
                            <div class="comment">
                              <div class="comment-header">
                                <div class="comment-author">
                                  <div class="author-avatar">
                                    <i class="fas fa-user-circle"></i>
                                  </div>
                                  <div class="author-info">
                                    <strong>{{ comment.studentName }}</strong>
                                    <span class="comment-filiere">{{ comment.filiere }}</span>
                                  </div>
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
                      }
                    </div>
                  }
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
      overflow-x: hidden;
    }

    .container {
      width: 100%;
      padding: 0 2rem;
    }

    /* Animations */
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideInLeft {
      from {
        opacity: 0;
        transform: translateX(-50px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(50px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    .fade-in {
      opacity: 0;
      transform: translateY(30px);
      transition: all 0.8s ease-out;
    }

    .fade-in.animate-in {
      opacity: 1;
      transform: translateY(0);
    }

    .fade-in-delay-1 {
      transition-delay: 0.2s;
    }

    .fade-in-delay-2 {
      transition-delay: 0.4s;
    }

    .fade-in-delay-3 {
      transition-delay: 0.6s;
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
      transform: translateY(-2px);
    }

    /* Header Section */
    .club-header {
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 50%, var(--accent) 100%);
      color: white;
      padding: 4rem 0;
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
      background: url('/assets/tech-pattern.jpg') center/cover;
      opacity: 0.1;
      z-index: 0;
    }

    .header-content {
      display: grid;
      grid-template-columns: auto 1fr;
      align-items: center;
      gap: 3rem;
      position: relative;
      z-index: 1;
    }

    .club-logo {
      width: 140px;
      height: 140px;
      border-radius: 50%;
      overflow: hidden;
      border: 5px solid rgba(255,255,255,0.3);
      background: rgba(255,255,255,0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      transition: transform 0.3s;
    }

    .club-logo:hover {
      transform: scale(1.05);
    }

    .club-logo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .club-name {
      font-size: 3.5rem;
      font-weight: 800;
      margin-bottom: 1rem;
      line-height: 1.1;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
    }

    .club-tagline {
      font-size: 1.2rem;
      opacity: 0.9;
      font-weight: 300;
      margin-top: 0.5rem;
      letter-spacing: 2px;
    }

    .club-badges {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }

    .badge {
      padding: 0.6rem 1.2rem;
      border-radius: 25px;
      font-size: 0.9rem;
      font-weight: 600;
      backdrop-filter: blur(10px);
      transition: all 0.3s;
    }

    .badge.category {
      background: rgba(255,255,255,0.25);
      border: 1px solid rgba(255,255,255,0.3);
    }

    .badge.status {
      background: rgba(255,255,255,0.15);
      border: 1px solid rgba(255,255,255,0.2);
    }

    .badge.status.active {
      background: rgba(76, 175, 80, 0.3);
      border-color: rgba(76, 175, 80, 0.5);
    }

    .badge:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }

    /* Section Headers */
    .section-header {
      text-align: center;
      margin-bottom: 4rem;
    }

    .section-header h2 {
      font-size: 2.5rem;
      font-weight: 800;
      color: #667eea;
      margin-bottom: 1rem;
      position: relative;
    }

    .section-header p {
      font-size: 1.1rem;
      color: #666;
      max-width: 600px;
      margin: 0 auto;
    }

    .section-line {
      width: 100px;
      height: 4px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      margin: 1.5rem auto;
      border-radius: 2px;
    }

    /* Presentation Section */
    .presentation-section {
      padding: 6rem 0;
      background: white;
      position: relative;
    }

    .presentation-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(102, 126, 234, 0.3), transparent);
    }

    .presentation-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4rem;
      align-items: center;
    }

    .presentation-text h3 {
      font-size: 2rem;
      color: #333;
      margin-bottom: 1.5rem;
      font-weight: 700;
    }

    .club-description {
      font-size: 1.1rem;
      line-height: 1.8;
      color: #555;
      margin-bottom: 2rem;
    }

    .key-points {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .point-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 12px;
      transition: all 0.3s;
      border-left: 4px solid #667eea;
    }

    .point-item:hover {
      transform: translateX(10px);
      box-shadow: 0 5px 20px rgba(102, 126, 234, 0.2);
    }

    .point-item i {
      color: #667eea;
      font-size: 1.3rem;
      width: 30px;
    }

    .point-item span {
      font-weight: 600;
      color: #333;
    }

    .presentation-visual {
      position: relative;
    }

    .visual-card {
      position: relative;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 20px 40px rgba(0,0,0,0.1);
      transition: transform 0.3s;
    }

    .visual-card:hover {
      transform: translateY(-10px);
    }

    .visual-video {
      position: relative;
      height: 400px;
      overflow: hidden;
      background: #000;
    }

    .visual-video video {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s;
    }

    .visual-card:hover .visual-video video {
      transform: scale(1.05);
    }

    /* Fallback pour l'image poster si la vidéo ne charge pas */
    .visual-video::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('/assets/webest-hero.jpg') center/cover;
      z-index: -1;
    }

    .visual-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
      padding: 2rem;
    }

    .stats {
      display: flex;
      justify-content: space-around;
      text-align: center;
    }

    .stat {
      color: white;
    }

    .stat .number {
      display: block;
      font-size: 2rem;
      font-weight: 800;
      margin-bottom: 0.5rem;
    }

    .stat .label {
      font-size: 0.9rem;
      opacity: 0.8;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* History Section */
    .history-section {
      padding: 6rem 0;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    }

    .history-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 4rem;
      align-items: start;
    }

    .history-content h3 {
      font-size: 2rem;
      color: #333;
      margin-bottom: 1.5rem;
      font-weight: 700;
    }

    .history-content p {
      font-size: 1.1rem;
      line-height: 1.8;
      color: #555;
      margin-bottom: 2rem;
    }

    .timeline {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .timeline-item {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      padding: 1.5rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 5px 15px rgba(0,0,0,0.08);
      transition: all 0.3s;
    }

    .timeline-item:hover {
      transform: translateX(10px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
    }

    .year {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 700;
      min-width: 80px;
      text-align: center;
    }

    .event {
      color: #333;
      font-weight: 600;
    }

    .location-card {
      background: white;
      border-radius: 20px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      transition: transform 0.3s;
    }

    .location-card:hover {
      transform: translateY(-5px);
    }

    .location-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
      color: #667eea;
    }

    .location-header i {
      font-size: 1.5rem;
    }

    .location-header h4 {
      font-size: 1.3rem;
      font-weight: 700;
      margin: 0;
    }

    .location-info p {
      margin-bottom: 0.5rem;
      color: #555;
    }

    /* Missions Section */
    .missions-section {
      padding: 6rem 0;
      background: white;
    }

    .missions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 2rem;
    }

    .mission-card {
      background: white;
      border-radius: 20px;
      padding: 2.5rem;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.08);
      border: 1px solid rgba(102, 126, 234, 0.1);
      transition: all 0.3s;
      position: relative;
      overflow: hidden;
    }

    .mission-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(135deg, #667eea, #764ba2);
    }

    .mission-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 20px 40px rgba(102, 126, 234, 0.2);
    }

    .mission-icon {
      width: 80px;
      height: 80px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1.5rem;
      transition: transform 0.3s;
    }

    .mission-card:hover .mission-icon {
      transform: scale(1.1);
    }

    .mission-icon i {
      color: white;
      font-size: 2rem;
    }

    .mission-card h4 {
      font-size: 1.4rem;
      color: #333;
      margin-bottom: 1rem;
      font-weight: 700;
    }

    .mission-card p {
      color: #666;
      line-height: 1.6;
    }

    /* Activities Showcase */
    .activities-showcase {
      padding: 6rem 0;
      background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    }

    .activities-showcase-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .activity-item {
      position: relative;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      transition: transform 0.3s;
      height: 300px;
    }

    .activity-item:hover {
      transform: translateY(-10px);
    }

    .activity-image {
      position: relative;
      height: 100%;
      overflow: hidden;
    }

    .activity-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s;
    }

    .activity-item:hover .activity-image img {
      transform: scale(1.1);
    }

    .activity-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: linear-gradient(to top, rgba(0,0,0,0.9), transparent);
      padding: 2rem;
      color: white;
      transform: translateY(100%);
      transition: transform 0.3s;
    }

    .activity-item:hover .activity-overlay {
      transform: translateY(0);
    }

    .activity-overlay h4 {
      font-size: 1.3rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }

    .activity-overlay p {
      font-size: 0.9rem;
      opacity: 0.8;
    }

    /* Members Section */
    .members-section {
      padding: 6rem 0;
      background: white;
    }

    .members-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 2rem;
    }

    .member-card {
      background: white;
      border-radius: 20px;
      padding: 2.5rem;
      text-align: center;
      box-shadow: 0 10px 30px rgba(0,0,0,0.08);
      border: 1px solid rgba(102, 126, 234, 0.1);
      transition: all 0.3s;
      position: relative;
      overflow: hidden;
    }

    .member-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(135deg, #667eea, #764ba2);
    }

    .member-card:hover {
      transform: translateY(-10px);
      box-shadow: 0 20px 40px rgba(102, 126, 234, 0.2);
    }

    .member-avatar {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      overflow: hidden;
      margin: 0 auto 1.5rem;
      border: 4px solid #667eea;
      transition: transform 0.3s;
    }

    .member-card:hover .member-avatar {
      transform: scale(1.05);
    }

    .member-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .member-card h4 {
      font-size: 1.3rem;
      color: #333;
      margin-bottom: 0.5rem;
      font-weight: 700;
    }

    .member-role {
      color: #667eea;
      font-weight: 600;
      margin-bottom: 0.5rem;
      font-size: 1rem;
    }

    .member-filiere {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .member-contact {
      color: #667eea;
      text-decoration: none;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.8rem 1.5rem;
      border: 2px solid #667eea;
      border-radius: 25px;
      transition: all 0.3s;
    }

    .member-contact:hover {
      background: #667eea;
      color: white;
      transform: translateY(-2px);
    }

    /* Activities Section */
    .activities-section {
      padding: 6rem 0;
      background: linear-gradient(135deg, var(--bg) 0%, rgba(135, 206, 235, 0.05) 100%);
    }

    .activities-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 2rem;
    }

    .activity-card {
      background: white;
      border-radius: var(--border-radius-lg);
      padding: 2.5rem;
      box-shadow: 0 15px 35px rgba(0,0,0,0.08);
      border: 1px solid var(--border);
      transition: var(--transition);
      position: relative;
      overflow: hidden;
    }

    .activity-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, var(--primary), var(--accent));
    }

    .activity-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 25px 50px rgba(135, 206, 235, 0.15);
      border-color: var(--primary);
    }

    .activity-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .activity-header h3 {
      font-size: 1.8rem;
      color: var(--text);
      font-weight: 700;
    }

    .activity-date {
      color: var(--text-light);
      font-size: 0.9rem;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .activity-main-image {
      width: 100%;
      height: 250px;
      border-radius: var(--border-radius);
      overflow: hidden;
      margin: 1.5rem 0;
    }

    .activity-main-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: var(--transition);
    }

    .activity-main-image:hover img {
      transform: scale(1.05);
    }

    .activity-description {
      margin-bottom: 2rem;
      font-size: 1.1rem;
    }

    .activity-media h4 {
      font-size: 1.3rem;
      color: var(--primary);
      margin-bottom: 1.5rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .activity-stats {
      display: flex;
      justify-content: space-around;
      padding: 1.5rem 0;
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      margin: 1.5rem 0;
    }

    .stat-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-light);
      font-size: 0.9rem;
      font-weight: 500;
    }

    .stat-item i {
      color: var(--primary);
    }

    .media-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.5rem;
      opacity: 0;
      transition: var(--transition);
    }

    .media-item:hover .media-overlay {
      opacity: 1;
    }

    .video-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 2rem;
    }

    .author-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--primary);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 1rem;
    }

    .author-avatar i {
      font-size: 1.2rem;
    }

    .author-info {
      display: flex;
      flex-direction: column;
    }

    .media-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .media-item {
      border-radius: 15px;
      overflow: hidden;
      cursor: pointer;
      aspect-ratio: 1;
      position: relative;
      transition: all 0.3s;
      box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }

    .media-item:hover {
      transform: scale(1.05);
      box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
    }

    .media-item img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .video-thumbnail {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #667eea, #764ba2);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 2rem;
    }

    .activity-comments h4 {
      font-size: 1.3rem;
      color: var(--primary);
      margin-bottom: 1.5rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .comments-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .comments-header h4 {
      margin-bottom: 0;
    }

    .btn-toggle-comments {
      background: linear-gradient(135deg, var(--primary), var(--accent));
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 25px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
    }

    .btn-toggle-comments:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
    }

    .btn-toggle-comments i {
      transition: transform 0.3s;
    }

    .comments-list {
      display: grid;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .comment {
      background: var(--bg);
      padding: 1.5rem;
      border-radius: var(--border-radius);
      border-left: 4px solid var(--primary);
      transition: var(--transition);
    }

    .comment:hover {
      transform: translateX(5px);
      box-shadow: 0 5px 15px rgba(135, 206, 235, 0.1);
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
      font-weight: 700;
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
      transition: color 0.3s;
    }

    .comment-rating i.filled {
      color: #ffc107;
    }

    .comment-text {
      color: #555;
      line-height: 1.6;
      margin-bottom: 0.5rem;
    }

    .comment-date {
      color: #999;
      font-size: 0.8rem;
    }

    .activity-footer {
      padding-top: 2rem;
      border-top: 1px solid rgba(0,0,0,0.1);
    }

    .participants-count {
      color: #667eea;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
    }

    /* Responsive */
    @media (max-width: 1024px) {
      .presentation-grid {
        grid-template-columns: 1fr;
        gap: 3rem;
      }

      .visual-video {
        height: 350px;
      }

      .history-grid {
        grid-template-columns: 1fr;
        gap: 3rem;
      }

      .activities-showcase-grid {
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      }

      .activities-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 1.5rem;
      }
    }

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
        font-size: 2.5rem;
      }

      .section-header h2 {
        font-size: 2rem;
      }

      .presentation-text h3 {
        font-size: 1.5rem;
      }

      .visual-video {
        height: 300px;
      }

      .history-content h3 {
        font-size: 1.5rem;
      }

      .missions-grid {
        grid-template-columns: 1fr;
      }

      .activities-showcase-grid {
        grid-template-columns: 1fr;
      }

      .activities-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }

      .activity-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .comment-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .members-grid {
        grid-template-columns: 1fr;
      }

      .timeline {
        gap: 1rem;
      }

      .timeline-item {
        padding: 1rem;
      }
    }

    @media (max-width: 480px) {
      .club-name {
        font-size: 2rem;
      }

      .section-header h2 {
        font-size: 1.5rem;
      }

      .presentation-section,
      .history-section,
      .missions-section,
      .activities-showcase,
      .members-section,
      .activities-section {
        padding: 4rem 0;
      }

      .visual-video {
        height: 250px;
      }

      .mission-card,
      .member-card,
      .activity-card {
        padding: 2rem;
      }

      .stats {
        flex-direction: column;
        gap: 1rem;
      }

      .stat {
        text-align: center;
      }
    }
  `]
})
export class ClubDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clubService = inject(ClubService);
  private readonly fb = inject(FormBuilder);
  private readonly mediaPostService = inject(MediaPostService);
  private readonly videoService = inject(VideoService);
  private readonly realisationService = inject(RealisationService);

  club: ClubResponse | null = null;
  loading = true;
  error = '';

  // Données mockées pour la démonstration
  clubMembers: ClubMember[] = [];
  clubActivities: ClubActivity[] = [];
  selectedImage: string | null = null;
  selectedVideo: string | null = null;
  showComments: { [key: string]: boolean } = {};

  // Données réelles des médias
  mediaPosts: MediaPost[] = [];
  videoProjects: VideoResponse[] = [];
  realisations: Realisation[] = [];
  mediaLoading = true;
  videosLoading = true;
  realisationsLoading = true;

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
    this.initScrollAnimations();
  }

  private initScrollAnimations(): void {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, observerOptions);

    // Observer les éléments avec la classe fade-in
    setTimeout(() => {
      const animatedElements = document.querySelectorAll('.fade-in');
      animatedElements.forEach(el => observer.observe(el));
    }, 100);
  }

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // Méthodes dynamiques pour adapter le contenu à chaque club
  getClubTagline(): string {
    const taglines: { [key: string]: string } = {
      'WEBEST': 'Innovation • Créativité • Technologie',
      'default': 'Passion • Engagement • Excellence'
    };
    return taglines[this.club?.name || ''] || taglines['default'];
  }

  getPresentationSubtitle(): string {
    const subtitles: { [key: string]: string } = {
      'WEBEST': 'Découvrez l\'univers WEBEST, où la technologie rencontre la créativité',
      'default': `Découvrez l\'univers ${this.club?.name}, une aventure passionnante`
    };
    return subtitles[this.club?.name || ''] || subtitles['default'];
  }

  getClubDescription(): string {
    const descriptions: { [key: string]: string } = {
      'WEBEST': 'WEBEST est un club socio-culturel dynamique au sein de l\'ESTN (École Supérieure de Technologie de Nador). Notre nom fusionne "WEB" et "EST", reflétant parfaitement notre mission : rapprocher les étudiants autour du numérique, du développement web et des nouvelles technologies.',
      'default': `${this.club?.name || 'Ce club'} est une association étudiante dynamique qui rassemble des passionnés autour d\'objectifs communs. Notre mission est de développer les compétences, créer des opportunités et favoriser l\'engagement étudiant.`
    };
    return descriptions[this.club?.name || ''] || descriptions['default'];
  }

  getClubKeyPoints(): { icon: string; text: string }[] {
    const keyPointsData: { [key: string]: { icon: string; text: string }[] } = {
      'WEBEST': [
        { icon: 'fas fa-code', text: 'Développement web et mobile' },
        { icon: 'fas fa-lightbulb', text: 'Innovation et créativité' },
        { icon: 'fas fa-users', text: 'Communauté passionnée' }
      ],
      'default': [
        { icon: 'fas fa-star', text: 'Excellence académique' },
        { icon: 'fas fa-handshake', text: 'Collaboration' },
        { icon: 'fas fa-rocket', text: 'Innovation' }
      ]
    };
    return keyPointsData[this.club?.name || ''] || keyPointsData['default'];
  }

  hasClubVideo(): boolean {
    return true;
  }

  getClubVideoUrl(): string {
    return '/assets/intro-video.mp4';
  }

  getClubPosterUrl(): string {
    return `/assets/${this.club?.name?.toLowerCase()}-hero.jpg`;
  }

  getMemberCount(): number {
    const memberCounts: { [key: string]: number } = {
      'WEBEST': 50,
      'default': 30
    };
    return memberCounts[this.club?.name || ''] || memberCounts['default'];
  }

  getProjectCount(): number {
    const projectCounts: { [key: string]: number } = {
      'WEBEST': 20,
      'default': 10
    };
    return projectCounts[this.club?.name || ''] || projectCounts['default'];
  }

  getEventCount(): number {
    const eventCounts: { [key: string]: number } = {
      'WEBEST': 15,
      'default': 8
    };
    return eventCounts[this.club?.name || ''] || eventCounts['default'];
  }

  getClubHistory(): string {
    const histories: { [key: string]: string } = {
      'WEBEST': 'Fondé au sein de l\'ESTN, établissement affilié à l\'Université Mohammed Premier d\'Oujda et créé en octobre 2020, WEBEST s\'épanouit dans un environnement technique et innovant. L\'ESTN offre un Diplôme Universitaire de Technologie (DUT) avec des formations de haut niveau en développement d\'applications web et mobile, web marketing, finance et gestion logistique.',
      'default': `${this.club?.name || 'Ce club'} a été créé avec la vision de rassembler des étudiants partageant les mêmes passions. Depuis sa création, il a su évoluer et s\'adapter pour devenir un acteur majeur de la vie étudiante.`
    };
    return histories[this.club?.name || ''] || histories['default'];
  }

  getClubTimeline(): { year: string; event: string }[] {
    const timelines: { [key: string]: { year: string; event: string }[] } = {
      'WEBEST': [
        { year: '2020', event: 'Création de l\'ESTN' },
        { year: '2021', event: 'Naissance de WEBEST' },
        { year: '2024', event: 'Expansion des activités' }
      ],
      'default': [
        { year: '2020', event: 'Fondation du club' },
        { year: '2021', event: 'Premiers projets' },
        { year: '2024', event: 'Reconnaissance et croissance' }
      ]
    };
    return timelines[this.club?.name || ''] || timelines['default'];
  }

  getClubLocation(): string {
    const locations: { [key: string]: string } = {
      'WEBEST': 'ESTN - École Supérieure de Technologie de Nador',
      'default': 'Établissement d\'enseignement supérieur'
    };
    return locations[this.club?.name || ''] || locations['default'];
  }

  getClubAddress(): string {
    const addresses: { [key: string]: string } = {
      'WEBEST': 'Selouane, à côté de la Faculté Polydisciplinaire',
      'default': 'Campus universitaire'
    };
    return addresses[this.club?.name || ''] || addresses['default'];
  }

  getClubDetails(): string {
    const details: { [key: string]: string } = {
      'WEBEST': 'BP 1458, Nador 62000 - Affiliée à l\'Université Mohammed Premier d\'Oujda',
      'default': 'Détails de localisation disponibles'
    };
    return details[this.club?.name || ''] || details['default'];
  }

  getClubMissions(): { icon: string; title: string; description: string }[] {
    const missionsData: { [key: string]: { icon: string; title: string; description: string }[] } = {
      'WEBEST': [
        {
          icon: 'fas fa-graduation-cap',
          title: 'Formation',
          description: 'Renforcer les compétences des étudiants en dehors des cours through des ateliers pratiques et des workshops spécialisés.'
        },
        {
          icon: 'fas fa-calendar-alt',
          title: 'Événements',
          description: 'Organiser des hackathons, conférences et activités para-universitaires pour stimuler l\'innovation.'
        },
        {
          icon: 'fas fa-network-wired',
          title: 'Networking',
          description: 'Créer du lien social entre étudiants passionnés et développer un réseau professionnel.'
        },
        {
          icon: 'fas fa-trophy',
          title: 'Représentation',
          description: 'Représenter l\'ESTN lors d\'événements inter-clubs et inter-écoles avec excellence.'
        }
      ],
      'default': [
        {
          icon: 'fas fa-users',
          title: 'Communauté',
          description: 'Créer une communauté solide et soudée autour d\'intérêts communs et de valeurs partagées.'
        },
        {
          icon: 'fas fa-graduation-cap',
          title: 'Apprentissage',
          description: 'Faciliter l\'apprentissage et le développement des compétences par des activités pratiques.'
        },
        {
          icon: 'fas fa-bullhorn',
          title: 'Communication',
          description: 'Promouvoir les activités du club et créer des ponts avec l\'extérieur.'
        },
        {
          icon: 'fas fa-star',
          title: 'Excellence',
          description: 'Viser l\'excellence dans toutes les initiatives et représenter fièrement notre établissement.'
        }
      ]
    };
    return missionsData[this.club?.name || ''] || missionsData['default'];
  }

  getClubActivities(): { title: string; description: string; image: string; date: string; images: string[]; videos: string[]; comments: ActivityComment[]; participants: number }[] {
    const activitiesData: { [key: string]: { title: string; description: string; image: string; date: string; images: string[]; videos: string[]; comments: ActivityComment[]; participants: number }[] } = {
      'WEBEST': [
        {
          title: 'Gala du club',
          description: 'Soirée de gala annuelle pour célébrer les réussites et renforcer les liens. Une soirée mémorable avec remise de prix, spectacles et dîner.',
          image: '/assets/galaa.jpg',
          date: '2024-03-15',
          images: ['/assets/gala1.jpg', '/assets/gala2.jpg', '/assets/gala3.jpg'],
          videos: ['/assets/galaa.mp4'],
          comments: [
            { id: 1, studentName: 'Sarah Benali', filiere: 'Génie Informatique', rating: 5, comment: 'Soirée magnifique ! Organisation parfaite et ambiance incroyable.', date: '2024-03-16' },
            { id: 2, studentName: 'Mohamed Amrani', filiere: 'Génie Électrique', rating: 5, comment: 'Un gala inoubliable, félicitations à toute l\'équipe !', date: '2024-03-16' },
            { id: 3, studentName: 'Fatima Zahra', filiere: 'Génie Mécanique', rating: 4, comment: 'Très belle soirée, juste un peu de retard dans le programme.', date: '2024-03-17' }
          ],
          participants: 150
        },
        {
          title: 'Journée d\'intégration',
          description: 'Accueil et intégration des nouveaux membres dans l\'esprit du club. Jeux de team building, présentation des activités et repas convivial.',
          image: '/assets/integration.jpg',
          date: '2024-02-10',
          images: [],
          videos: ['/assets/integration-video.mp4'],
          comments: [
            { id: 4, studentName: 'Youssef Tazi', filiere: 'Génie Civil', rating: 5, comment: 'Super ambiance ! J\'ai tout de suite senti l\'esprit du club.', date: '2024-02-11' },
            { id: 5, studentName: 'Nadia Karim', filiere: 'Génie Chimique', rating: 4, comment: 'Bonne organisation, activités variées et intéressantes.', date: '2024-02-11' }
          ],
          participants: 80
        },
        {
          title: 'Don de sang',
          description: 'Campagne de don solidaire pour sauver des vies. Collaboration avec le centre hospitalier régional.',
          image: '/assets/webest-blood-donation.jpg',
          date: '2024-01-20',
          images: ['/assets/blood1.jpg', '/assets/blood2.jpg'],
          videos: [],
          comments: [
            { id: 6, studentName: 'Omar Kabbaj', filiere: 'Génie Informatique', rating: 5, comment: 'Initiative très noble, fier d\'y avoir participé.', date: '2024-01-21' },
            { id: 7, studentName: 'Lina Ait', filiere: 'Génie Électrique', rating: 5, comment: 'Organisation impeccable, geste citoyen important.', date: '2024-01-21' }
          ],
          participants: 120
        },
        {
          title: 'Collaboration avec ENACTUS',
          description: 'Partenariat et sortie collaborative avec le club ENACTUS. Ateliers d\'entrepreneuriat et projet commun.',
          image: '/assets/webest-enactus.jpg',
          date: '2024-02-25',
          images: ['/assets/enactus1.jpg'],
          videos: ['/assets/enactus-video.mp4'],
          comments: [
            { id: 8, studentName: 'Karim Benz', filiere: 'Génie Industriel', rating: 5, comment: 'Excellente collaboration, beaucoup appris !', date: '2024-02-26' },
            { id: 9, studentName: 'Imane Rahmani', filiere: 'Génie Informatique', rating: 4, comment: 'Bonne initiative, j\'aimerais voir plus de collaborations.', date: '2024-02-27' }
          ],
          participants: 60
        },
        {
          title: 'Marathon pour la Journée de la Femme',
          description: 'Événement sportif solidaire pour célébrer la Journée de la Femme. Course de 5km avec remise de médailles.',
          image: '/assets/webest-women-marathon.jpg',
          date: '2024-03-08',
          images: ['/assets/marathon1.jpg', '/assets/marathon2.jpg'],
          videos: [],
          comments: [
            { id: 10, studentName: 'Meriem Alaoui', filiere: 'Génie Mécanique', rating: 5, comment: 'Événement émouvant et bien organisé !', date: '2024-03-09' },
            { id: 11, studentName: 'Hassan Mourad', filiere: 'Génie Civil', rating: 5, comment: 'Super initiative pour une bonne cause.', date: '2024-03-09' }
          ],
          participants: 200
        },
        {
          title: 'Tournoi',
          description: 'Compétition interne et tournois entre clubs pour favoriser l\'esprit d\'équipe. Football, basketball et volleyball.',
          image: '/assets/webest-tournament.jpg',
          date: '2024-04-05',
          images: [],
          videos: ['/assets/tournament-video.mp4'],
          comments: [
            { id: 12, studentName: 'Adam Said', filiere: 'Génie Électrique', rating: 5, comment: 'Tournoi génial, bonne ambiance sportive !', date: '2024-04-06' },
            { id: 13, studentName: 'Samira Kamal', filiere: 'Génie Chimique', rating: 4, comment: 'Bien organisé, mais manque d\'arbitres parfois.', date: '2024-04-06' }
          ],
          participants: 100
        }
      ],
      'default': [
        {
          title: 'Ateliers',
          description: 'Sessions pratiques et formations pour développer les compétences des membres.',
          image: '/assets/default-workshop.jpg',
          date: '2024-03-01',
          images: ['/assets/workshop1.jpg'],
          videos: [],
          comments: [
            { id: 14, studentName: 'Étudiant Exemple', filiere: 'Génie', rating: 4, comment: 'Atelier très instructif.', date: '2024-03-02' }
          ],
          participants: 30
        },
        {
          title: 'Événements',
          description: 'Organisation d\'activités et rencontres pour renforcer les liens.',
          image: '/assets/default-events.jpg',
          date: '2024-02-15',
          images: ['/assets/event1.jpg'],
          videos: [],
          comments: [
            { id: 15, studentName: 'Étudiant Exemple', filiere: 'Génie', rating: 4, comment: 'Bon événement.', date: '2024-02-16' }
          ],
          participants: 50
        },
        {
          title: 'Projets',
          description: 'Initiatives collaboratives pour développer des solutions innovantes.',
          image: '/assets/default-projects.jpg',
          date: '2024-01-10',
          images: ['/assets/project1.jpg'],
          videos: [],
          comments: [
            { id: 16, studentName: 'Étudiant Exemple', filiere: 'Génie', rating: 4, comment: 'Projet intéressant.', date: '2024-01-11' }
          ],
          participants: 25
        },
        {
          title: 'Réseautage',
          description: 'Connexions professionnelles avec des entreprises et des anciens.',
          image: '/assets/default-networking.jpg',
          date: '2024-03-20',
          images: ['/assets/networking1.jpg'],
          videos: [],
          comments: [
            { id: 17, studentName: 'Étudiant Exemple', filiere: 'Génie', rating: 4, comment: 'Bonne opportunité de réseautage.', date: '2024-03-21' }
          ],
          participants: 40
        }
      ]
    };
    return activitiesData[this.club?.name || ''] || activitiesData['default'];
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
        this.loadMockData();
        this.loadMediaData();
      },
      error: (err) => {
        console.error('Error loading club details:', err);
        this.error = 'Erreur lors du chargement des détails du club';
        this.loading = false;
      }
    });
  }

  private loadMediaData(): void {
    if (!this.club) return;

    const clubId = this.club.id;

    // Charger les posts sociaux publiés
    this.mediaPostService.getPublishedPostsByClub(clubId).subscribe({
      next: (posts: MediaPost[]) => {
        this.mediaPosts = posts;
        this.mediaLoading = false;
      },
      error: (err: any) => {
        console.error('Error loading media posts:', err);
        this.mediaLoading = false;
      }
    });

    // Charger les projets vidéo terminés uniquement
    this.videoService.getByStatus('COMPLETED').subscribe({
      next: (allVideos: VideoResponse[]) => {
        // Filter videos by club to show only this club's completed videos
        this.videoProjects = allVideos.filter(video => video.clubId === clubId);
        this.videosLoading = false;
      },
      error: (err: any) => {
        console.error('Error loading video projects:', err);
        this.videosLoading = false;
      }
    });

    // Charger les réalisations
    this.realisationService.getRealisationsByClub(clubId).subscribe({
      next: (realisations: Realisation[]) => {
        this.realisations = realisations;
        this.realisationsLoading = false;
      },
      error: (err: any) => {
        console.error('Error loading realisations:', err);
        this.realisationsLoading = false;
      }
    });
  }
  
  private loadMockData(): void {
    // Données mockées pour la démonstration
    this.clubMembers = [
      {
        id: 1,
        name: 'Hiba Hmadouch',
        role: 'Présidente',
        filiere: 'Développement Web',
        avatar: '/assets/members/hiba-hmadouch.jpg',
        email: 'hiba.hmadouch@estn.ma',
        rating: 5,
        joinedDate: '2023-09-01'
      },
      {
        id: 2,
        name: 'Rayan Azahhaf',
        role: 'Vice-Président',
        filiere: 'Intelligence Artificielle',
        avatar: '/assets/members/rayan-azahhaf.jpg',
        email: 'rayan.azahhaf@estn.ma',
        rating: 5,
        joinedDate: '2023-09-01'
      },
      {
        id: 3,
        name: 'Khadija Ait Bella',
        role: 'Responsable Communication',
        filiere: 'Marketing Digital',
        avatar: '/assets/members/khadija-ait-bella.jpg',
        email: 'khadija.aitbella@estn.ma',
        rating: 5,
        joinedDate: '2023-10-15'
      },
      {
        id: 4,
        name: 'Wissal El Idrissii',
        role: 'Responsable Événements',
        filiere: 'Management',
        avatar: '/assets/members/wissal-el-idrissii.jpg',
        email: 'wissal.elidrissii@estn.ma',
        rating: 4,
        joinedDate: '2023-10-15'
      },
      {
        id: 5,
        name: 'Chaimae Zaouat',
        role: 'Responsable Pédagogie',
        filiere: 'Design UX/UI',
        avatar: '/assets/members/chaimae-zaouat.jpg',
        email: 'chaimae.zaouat@estn.ma',
        rating: 5,
        joinedDate: '2023-11-01'
      },
      {
        id: 6,
        name: 'Aymen Beggar',
        role: 'Développeur Senior',
        filiere: 'Développement Mobile',
        avatar: '/assets/members/aymen-beggar.jpg',
        email: 'aymen.beggar@estn.ma',
        rating: 5,
        joinedDate: '2023-11-01'
      },
      {
        id: 7,
        name: 'Anas Jarniji',
        role: 'Responsable Technique',
        filiere: 'Cybersécurité',
        avatar: '/assets/members/anas-jarniji.jpg',
        email: 'anas.jarniji@estn.ma',
        rating: 4,
        joinedDate: '2023-12-01'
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

  toggleComments(activityTitle: string): void {
    this.showComments[activityTitle] = !this.showComments[activityTitle];
  }

  areCommentsVisible(activityTitle: string): boolean {
    return this.showComments[activityTitle] || false;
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

  getClubImage(clubName: string): string {
    switch(clubName?.toLowerCase()) {
      case 'webest':
        return '/assets/webest .jpeg';
      case 'enactus':
        return '/assets/enactus 1.jpeg';
      case 'feysa':
        return '/assets/Aya Hamdaoui Faysa.png';
      case 'elite':
        return '/assets/Haytam Maalmin Elite.jpeg';
      default:
        return '/assets/default-club.jpg';
    }
  }
}