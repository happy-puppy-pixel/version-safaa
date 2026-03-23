import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MediaPostService, MediaPost, CreateMediaPostRequest, UpdateMediaPostRequest } from '../../core/services/media-post.service';
import { VideoService, VideoResponse, CreateVideoRequest, UpdateVideoRequest } from '../../core/services/video.service';
import { RealisationService, Realisation, CreateRealisationRequest, UpdateRealisationRequest } from '../../core/services/realisation.service';

interface Toast {
  message: string;
  type: 'success' | 'error';
}

@Component({
  selector: 'app-media-manager-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="media-dashboard">
      <!-- Header -->
      <div class="dashboard-header">
        <h1>📱 Media Manager Dashboard</h1>
        <p class="header-subtitle">Gérez les posts, vidéos et réalisations de tous les clubs</p>
      </div>

      <!-- Tabs Navigation -->
      <div class="tabs-container">
        <button class="tab-btn" 
                [class.active]="activeTab === 'posts'" 
                (click)="activeTab = 'posts'">
          📸 Posts Sociaux
        </button>
        <button class="tab-btn" 
                [class.active]="activeTab === 'videos'" 
                (click)="activeTab = 'videos'">
          🎬 Projets Vidéo
        </button>
        <button class="tab-btn" 
                [class.active]="activeTab === 'realisations'" 
                (click)="activeTab = 'realisations'">
          🏆 Nos Réalisations
        </button>
      </div>

      <!-- Toast Notification -->
      @if (toast) {
        <div class="toast" [class]="toast.type">
          {{ toast.message }}
        </div>
      }

      <!-- Post Form Modal -->
      @if (showPostForm) {
        <div class="modal-overlay" (click)="cancelPostForm()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Créer un nouveau post</h3>
              <button class="close-btn" (click)="cancelPostForm()">&times;</button>
            </div>
            <form [formGroup]="postForm" (ngSubmit)="submitPost()" class="modal-form">
              <div class="form-group">
                <label for="platform">Plateforme *</label>
                <select id="platform" formControlName="platform" class="form-control">
                  <option value="FACEBOOK">Facebook</option>
                  <option value="INSTAGRAM">Instagram</option>
                  <option value="LINKEDIN">LinkedIn</option>
                  <option value="TWITTER">Twitter</option>
                </select>
              </div>
              <div class="form-group">
                <label for="title">Titre *</label>
                <input id="title" type="text" formControlName="title" class="form-control" placeholder="Entrez le titre du post">
              </div>
              <div class="form-group">
                <label for="content">Contenu *</label>
                <textarea id="content" formControlName="content" class="form-control" rows="4" placeholder="Entrez le contenu du post"></textarea>
              </div>
              <div class="form-group">
                <label for="imageUrl">URL de l'image</label>
                <input id="imageUrl" type="text" formControlName="imageUrl" class="form-control" placeholder="https://example.com/image.jpg">
              </div>
              <div class="form-group">
                <label for="scheduledAt">Date de programmation</label>
                <input id="scheduledAt" type="datetime-local" formControlName="scheduledAt" class="form-control">
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-secondary" (click)="cancelPostForm()">Annuler</button>
                <button type="submit" class="btn-primary" [disabled]="postForm.invalid || isSubmitting">
                  @if (isSubmitting) {
                    <i class="fas fa-spinner fa-spin"></i> Création...
                  } @else {
                    Créer le post
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Video Form Modal -->
      @if (showVideoForm) {
        <div class="modal-overlay" (click)="cancelVideoForm()">
          <div class="modal-content" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Créer un nouveau projet vidéo</h3>
              <button class="close-btn" (click)="cancelVideoForm()">&times;</button>
            </div>
            <form [formGroup]="videoForm" (ngSubmit)="submitVideo()" class="modal-form">
              <div class="form-group">
                <label for="videoTitle">Titre *</label>
                <input id="videoTitle" type="text" formControlName="title" class="form-control" placeholder="Entrez le titre du projet">
              </div>
              <div class="form-group">
                <label for="videoDescription">Description *</label>
                <textarea id="videoDescription" formControlName="description" class="form-control" rows="4" placeholder="Décrivez le projet vidéo"></textarea>
              </div>
              <div class="form-group">
                <label for="videoCategory">Catégorie *</label>
                <select id="videoCategory" formControlName="category" class="form-control">
                  <option value="">Sélectionnez une catégorie</option>
                  <option value="EDUCATION">Éducation</option>
                  <option value="EVENT">Événement</option>
                  <option value="PROMOTION">Promotion</option>
                  <option value="INTERVIEW">Interview</option>
                  <option value="TUTORIAL">Tutoriel</option>
                  <option value="DOCUMENTARY">Documentaire</option>
                </select>
              </div>
              <div class="form-group">
                <label for="videoDuration">Durée estimée (minutes) *</label>
                <input id="videoDuration" type="number" formControlName="estimatedDuration" class="form-control" min="1" placeholder="30">
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-secondary" (click)="cancelVideoForm()">Annuler</button>
                <button type="submit" class="btn-primary" [disabled]="videoForm.invalid || isSubmitting">
                  @if (isSubmitting) {
                    <i class="fas fa-spinner fa-spin"></i> Création...
                  } @else {
                    Créer le projet
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Posts Sociaux Section -->
      @if (activeTab === 'posts') {
        <div class="section">
          <div class="section-header">
            <h2>📸 Posts Sociaux</h2>
            <button class="btn-primary" (click)="createPost()">
              <i class="fas fa-plus"></i> Créer un post
            </button>
          </div>

          @if (isLoadingPosts) {
            <div class="loading">
              <i class="fas fa-spinner fa-spin"></i>
              Chargement des posts...
            </div>
          }

          @if (!isLoadingPosts && socialPosts.length === 0) {
            <div class="empty-state">
              <i class="fas fa-images"></i>
              <p>Aucun post social trouvé</p>
            </div>
          }

          <div class="posts-grid">
            @for (post of socialPosts; track post.id) {
              <div class="post-card">
                <div class="post-image">
                  @if (post.imageUrl) {
                    <img [src]="post.imageUrl" [alt]="post.title">
                  } @else {
                    <div class="image-placeholder">
                      <i class="fas fa-image"></i>
                    </div>
                  }
                  <div class="post-overlay">
                    <span class="platform-badge {{ post.platform.toLowerCase() }}">
                      <i [class]="'fab fa-' + getPlatformIcon(post.platform)"></i>
                      {{ post.platform }}
                    </span>
                  </div>
                </div>
                
                <div class="post-content">
                  <h3>{{ post.title }}</h3>
                  <p class="post-excerpt">{{ post.content | slice:0:100 }}...</p>
                  
                  <div class="post-stats">
                    <span class="stat"><i class="fas fa-heart"></i> {{ post.likes || 0 }}</span>
                    <span class="stat"><i class="fas fa-comment"></i> {{ post.comments || 0 }}</span>
                    <span class="stat"><i class="fas fa-share"></i> {{ post.shares || 0 }}</span>
                  </div>
                  
                  <div class="post-meta">
                    <span class="status-badge {{ getStatusClass(post.status) }}">
                      {{ getStatusLabel(post.status) }}
                    </span>
                    <span class="post-date">{{ formatDate(post.createdAt) }}</span>
                  </div>
                  
                  <div class="post-actions">
                    <button class="btn-sm btn-primary" (click)="editPost(post)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-success" (click)="publishPost(post)" 
                            [disabled]="post.status === 'PUBLISHED'">
                      <i class="fas fa-paper-plane"></i>
                    </button>
                    <button class="btn-sm btn-danger" (click)="deletePost(post)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Projets Vidéo Section -->
      @if (activeTab === 'videos') {
        <div class="section">
          <div class="section-header">
            <h2>🎬 Projets Vidéo</h2>
            <button class="btn-primary" (click)="createVideo()">
              <i class="fas fa-plus"></i> Créer un projet
            </button>
          </div>

          @if (isLoadingVideos) {
            <div class="loading">
              <i class="fas fa-spinner fa-spin"></i>
              Chargement des vidéos...
            </div>
          }

          @if (!isLoadingVideos && videoProjects.length === 0) {
            <div class="empty-state">
              <i class="fas fa-video"></i>
              <p>Aucun projet vidéo trouvé</p>
            </div>
          }

          <div class="videos-grid">
            @for (video of videoProjects; track video.id) {
              <div class="video-card">
                <div class="video-thumbnail">
                  @if (video.thumbnailUrl) {
                    <img [src]="video.thumbnailUrl" [alt]="video.title">
                  } @else {
                    <div class="thumbnail-placeholder">
                      <i class="fas fa-play-circle"></i>
                    </div>
                  }
                  <div class="video-overlay">
                    <span class="status-badge {{ getVideoStatusClass(video.status) }}">
                      {{ getVideoStatusLabel(video.status) }}
                    </span>
                  </div>
                </div>
                
                <div class="video-content">
                  <h3>{{ video.title }}</h3>
                  <p class="video-description">{{ video.description | slice:0:80 }}...</p>
                  
                  <div class="video-progress">
                    <div class="progress-bar">
                      <div class="progress-fill" [style.width.%]="video.progress || 0"></div>
                    </div>
                    <span class="progress-text">{{ video.progress || 0 }}%</span>
                  </div>
                  
                  <div class="video-timeline">
                    <label class="timeline-item">
                      <input type="checkbox" [checked]="isTimelineComplete(video.timelineScenario)" disabled>
                      <span>Scénario ✓</span>
                    </label>
                    <label class="timeline-item">
                      <input type="checkbox" [checked]="isTimelineComplete(video.timelineShooting)" disabled>
                      <span>Tournage ✓</span>
                    </label>
                    <label class="timeline-item">
                      <input type="checkbox" [checked]="isTimelineComplete(video.timelineEditing)" disabled>
                      <span>Montage ✓</span>
                    </label>
                    <label class="timeline-item">
                      <input type="checkbox" [checked]="isTimelineComplete(video.timelineFinalization)" disabled>
                      <span>Finalisation ✓</span>
                    </label>
                  </div>
                  
                  <div class="video-actions">
                    <button class="btn-sm btn-primary" (click)="editVideo(video)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-secondary" (click)="advanceProgress(video)">
                      <i class="fas fa-forward"></i>
                    </button>
                    <button class="btn-sm btn-danger" (click)="deleteVideo(video)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Réalisations Section -->
      @if (activeTab === 'realisations') {
        <div class="section">
          <div class="section-header">
            <h2>🏆 Nos Réalisations</h2>
            <button class="btn-primary" (click)="createRealisation()">
              <i class="fas fa-plus"></i> Créer une réalisation
            </button>
          </div>

          @if (isLoadingRealisations) {
            <div class="loading">
              <i class="fas fa-spinner fa-spin"></i>
              Chargement des réalisations...
            </div>
          }

          @if (!isLoadingRealisations && realisations.length === 0) {
            <div class="empty-state">
              <i class="fas fa-trophy"></i>
              <p>Aucune réalisation trouvée</p>
            </div>
          }

          <div class="realisations-grid">
            @for (realisation of realisations; track realisation.id) {
              <div class="realisation-card">
                <div class="realisation-image">
                  @if (realisation.images && realisation.images.length > 0) {
                    <img [src]="realisation.images[0]" [alt]="realisation.title">
                  } @else {
                    <div class="image-placeholder">
                      <i class="fas fa-trophy"></i>
                    </div>
                  }
                </div>
                
                <div class="realisation-content">
                  <h3>{{ realisation.title }}</h3>
                  <p class="realisation-description">{{ realisation.description | slice:0:80 }}...</p>
                  
                  <div class="realisation-meta">
                    <span class="realisation-date">
                      <i class="fas fa-calendar"></i>
                      {{ formatDate(realisation.date) }}
                    </span>
                  </div>
                  
                  @if (realisation.images && realisation.images.length > 0) {
                    <div class="gallery-preview">
                      <span class="gallery-count">
                        <i class="fas fa-images"></i>
                        {{ realisation.images.length }} photos
                      </span>
                    </div>
                  }
                  
                  @if (realisation.videos && realisation.videos.length > 0) {
                    <div class="video-preview">
                      <span class="video-count">
                        <i class="fas fa-video"></i>
                        {{ realisation.videos.length }} vidéos
                      </span>
                    </div>
                  }
                  
                  <div class="realisation-actions">
                    <button class="btn-sm btn-primary" (click)="editRealisation(realisation)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-sm btn-danger" (click)="deleteRealisation(realisation)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .media-dashboard {
      padding: 2rem;
      background: #f8f9fa;
      min-height: 100vh;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .dashboard-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .dashboard-header h1 {
      color: #1a1a2e;
      font-size: 2.5rem;
      margin-bottom: 0.5rem;
    }

    .header-subtitle {
      color: #666;
      font-size: 1.1rem;
    }

    .tabs-container {
      display: flex;
      justify-content: center;
      gap: 1rem;
      margin-bottom: 2rem;
      flex-wrap: wrap;
    }

    .tab-btn {
      padding: 1rem 2rem;
      border: none;
      background: white;
      color: #666;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .tab-btn:hover {
      background: #f7c94b;
      color: white;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(247,201,75,0.3);
    }

    .tab-btn.active {
      background: #1a1a2e;
      color: white;
    }

    .section {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .section-header h2 {
      color: #1a1a2e;
      font-size: 1.8rem;
      margin: 0;
    }

    .btn-primary {
      background: #f7c94b;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-primary:hover {
      background: #e5b83f;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(247,201,75,0.3);
    }

    .btn-sm {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 6px;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.3s ease;
      margin: 0 0.25rem;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-success {
      background: #28a745;
      color: white;
    }

    .btn-danger {
      background: #dc3545;
      color: white;
    }

    .loading {
      text-align: center;
      padding: 3rem;
      color: #666;
      font-size: 1.1rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .empty-state i {
      font-size: 3rem;
      margin-bottom: 1rem;
      opacity: 0.5;
    }

    .posts-grid, .videos-grid, .realisations-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 2rem;
    }

    .post-card, .video-card, .realisation-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      transition: all 0.3s ease;
    }

    .post-card:hover, .video-card:hover, .realisation-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 25px rgba(0,0,0,0.15);
    }

    .post-image, .video-thumbnail, .realisation-image {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .post-image img, .video-thumbnail img, .realisation-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .image-placeholder, .thumbnail-placeholder {
      width: 100%;
      height: 100%;
      background: #f8f9fa;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ccc;
      font-size: 2rem;
    }

    .post-overlay, .video-overlay {
      position: absolute;
      top: 1rem;
      right: 1rem;
    }

    .platform-badge {
      background: rgba(0,0,0,0.8);
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .status-badge.published {
      background: #28a745;
      color: white;
    }

    .status-badge.draft {
      background: #6c757d;
      color: white;
    }

    .status-badge.scheduled {
      background: #ffc107;
      color: #212529;
    }

    .post-content, .video-content, .realisation-content {
      padding: 1.5rem;
    }

    .post-content h3, .video-content h3, .realisation-content h3 {
      color: #1a1a2e;
      margin-bottom: 0.5rem;
      font-size: 1.2rem;
    }

    .post-excerpt, .video-description, .realisation-description {
      color: #666;
      margin-bottom: 1rem;
      line-height: 1.5;
    }

    .post-stats {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .stat {
      color: #666;
      font-size: 0.9rem;
    }

    .post-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .post-date, .realisation-date {
      color: #666;
      font-size: 0.85rem;
    }

    .post-actions, .video-actions, .realisation-actions {
      display: flex;
      gap: 0.5rem;
    }

    .video-progress {
      margin-bottom: 1rem;
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 0.5rem;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #f7c94b, #e5b83f);
      transition: width 0.3s ease;
    }

    .progress-text {
      font-size: 0.85rem;
      color: #666;
      font-weight: 600;
    }

    .video-timeline {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .timeline-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: #666;
    }

    .timeline-item input[type="checkbox"] {
      accent-color: #f7c94b;
    }

    .gallery-preview, .video-preview {
      margin-bottom: 1rem;
    }

    .gallery-count, .video-count {
      background: #f8f9fa;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.85rem;
      color: #666;
    }

    .realisation-meta {
      margin-bottom: 1rem;
    }

    .toast {
      position: fixed;
      top: 2rem;
      right: 2rem;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      color: white;
      font-weight: 600;
      z-index: 1000;
      animation: slideIn 0.3s ease;
    }

    .toast.success {
      background: #28a745;
    }

    .toast.error {
      background: #dc3545;
    }

    // Modal Styles
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 12px;
      padding: 0;
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #eee;
    }

    .modal-header h3 {
      margin: 0;
      color: #1a1a2e;
      font-size: 1.3rem;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      color: #666;
      cursor: pointer;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: all 0.2s ease;
    }

    .close-btn:hover {
      background: #f8f9fa;
      color: #333;
    }

    .modal-form {
      padding: 1.5rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #333;
    }

    .form-control {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e9ecef;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
    }

    .form-control:focus {
      outline: none;
      border-color: #f7c94b;
      box-shadow: 0 0 0 3px rgba(247, 201, 75, 0.1);
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-secondary:hover {
      background: #5a6268;
      transform: translateY(-1px);
    }

    .btn-secondary:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
    }

    // Platform badge colors
    .platform-badge.facebook {
      background: #1877f2;
    }

    .platform-badge.instagram {
      background: #e4405f;
    }

    .platform-badge.linkedin {
      background: #0077b5;
    }

    .platform-badge.twitter {
      background: #1da1f2;
    }

    // Video status colors
    .status-badge.planning {
      background: #6c757d;
      color: white;
    }

    .status-badge.in-production {
      background: #fd7e14;
      color: white;
    }

    .status-badge.editing {
      background: #20c997;
      color: white;
    }

    .status-badge.completed {
      background: #28a745;
      color: white;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @media (max-width: 768px) {
      .media-dashboard {
        padding: 1rem;
      }
      
      .posts-grid, .videos-grid, .realisations-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }
      
      .tabs-container {
        flex-direction: column;
        align-items: stretch;
      }
      
      .section-header {
        flex-direction: column;
        align-items: stretch;
      }
    }
  `]
})
export class MediaManagerDashboardComponent implements OnInit {
  private readonly mediaPostService = inject(MediaPostService);
  private readonly videoService = inject(VideoService);
  private readonly realisationService = inject(RealisationService);
  private readonly fb = inject(FormBuilder);

  activeTab: 'posts' | 'videos' | 'realisations' = 'posts';
  toast: Toast | null = null;
  private toastTimer: any = null;

  // Data
  socialPosts: MediaPost[] = [];
  videoProjects: VideoResponse[] = [];
  realisations: Realisation[] = [];

  // Loading states
  isLoadingPosts = false;
  isLoadingVideos = false;
  isLoadingRealisations = false;

  // Form states
  showPostForm = false;
  showVideoForm = false;
  showRealisationForm = false;
  isSubmitting = false;

  // Forms
  postForm = this.fb.group({
    platform: ['FACEBOOK', Validators.required],
    title: ['', Validators.required],
    content: ['', Validators.required],
    imageUrl: [''],
    scheduledAt: ['']
  });

  videoForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    category: ['', Validators.required],
    estimatedDuration: [30, [Validators.required, Validators.min(1)]]
  });

  realisationForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    date: ['', Validators.required],
    mainImageUrl: ['', Validators.required]
  });

  ngOnInit(): void {
    this.loadSocialPosts();
    this.loadVideoProjects();
    this.loadRealisations();
  }

  // ── Data Loading ──
  loadSocialPosts(): void {
    this.isLoadingPosts = true;
    this.mediaPostService.getAllPosts().subscribe({
      next: (posts) => {
        this.socialPosts = posts;
        this.isLoadingPosts = false;
      },
      error: (err) => {
        this.showToast('Erreur lors du chargement des posts', 'error');
        this.isLoadingPosts = false;
      }
    });
  }

  loadVideoProjects(): void {
    this.isLoadingVideos = true;
    this.videoService.getAll().subscribe({
      next: (videos) => {
        this.videoProjects = videos;
        this.isLoadingVideos = false;
      },
      error: (err) => {
        this.showToast('Erreur lors du chargement des vidéos', 'error');
        this.isLoadingVideos = false;
      }
    });
  }

  loadRealisations(): void {
    this.isLoadingRealisations = true;
    this.realisationService.getAllRealisations().subscribe({
      next: (realisations) => {
        this.realisations = realisations;
        this.isLoadingRealisations = false;
      },
      error: (err) => {
        this.showToast('Erreur lors du chargement des réalisations', 'error');
        this.isLoadingRealisations = false;
      }
    });
  }

  // ── Posts Management ──
  createPost(): void {
    this.showPostForm = true;
  }

  submitPost(): void {
    if (this.postForm.invalid || this.isSubmitting) return;
    
    this.isSubmitting = true;
    const formData = this.postForm.value;
    
    const postRequest: CreateMediaPostRequest = {
      clubId: 1, // TODO: Get from current user's club
      platform: formData.platform!,
      title: formData.title!,
      content: formData.content!,
      imageUrl: formData.imageUrl || undefined,
      scheduledAt: formData.scheduledAt || undefined,
      status: 'DRAFT'
    };

    this.mediaPostService.createPost(postRequest).subscribe({
      next: (post) => {
        this.showToast('Post créé avec succès', 'success');
        this.showPostForm = false;
        this.postForm.reset();
        this.isSubmitting = false;
        this.loadSocialPosts();
      },
      error: (err) => {
        this.showToast('Erreur lors de la création du post', 'error');
        this.isSubmitting = false;
      }
    });
  }

  cancelPostForm(): void {
    this.showPostForm = false;
    this.postForm.reset();
  }

  editPost(post: MediaPost): void {
    this.showToast('Fonctionnalité d\'édition de post en cours', 'success');
  }

  publishPost(post: MediaPost): void {
    this.mediaPostService.publishPost(post.id).subscribe({
      next: () => {
        this.showToast('Post publié avec succès', 'success');
        this.loadSocialPosts();
      },
      error: (err) => {
        this.showToast('Erreur lors de la publication du post', 'error');
      }
    });
  }

  deletePost(post: MediaPost): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce post ?')) {
      this.mediaPostService.deletePost(post.id).subscribe({
        next: () => {
          this.showToast('Post supprimé avec succès', 'success');
          this.loadSocialPosts();
        },
        error: (err) => {
          this.showToast('Erreur lors de la suppression du post', 'error');
        }
      });
    }
  }

  // ── Videos Management ──
  createVideo(): void {
    this.showVideoForm = true;
  }

  submitVideo(): void {
    if (this.videoForm.invalid || this.isSubmitting) return;
    
    this.isSubmitting = true;
    const formData = this.videoForm.value;
    
    const videoRequest: CreateVideoRequest = {
      clubId: 1, // TODO: Get from current user's club
      title: formData.title!,
      description: formData.description!,
      category: formData.category!,
      estimatedDuration: formData.estimatedDuration!,
      status: 'PLANNING',
      progress: 0
    };

    this.videoService.create(videoRequest).subscribe({
      next: (video) => {
        this.showToast('Projet vidéo créé avec succès', 'success');
        this.showVideoForm = false;
        this.videoForm.reset();
        this.isSubmitting = false;
        this.loadVideoProjects();
      },
      error: (err) => {
        this.showToast('Erreur lors de la création du projet vidéo', 'error');
        this.isSubmitting = false;
      }
    });
  }

  cancelVideoForm(): void {
    this.showVideoForm = false;
    this.videoForm.reset();
  }

  editVideo(video: VideoResponse): void {
    this.showToast('Fonctionnalité d\'édition de vidéo en cours', 'success');
  }

  advanceProgress(video: VideoResponse): void {
    const newProgress = Math.min(100, (video.progress || 0) + 10);
    this.videoService.updateProgress(video.id, newProgress).subscribe({
      next: () => {
        this.showToast('Progression mise à jour', 'success');
        this.loadVideoProjects();
      },
      error: (err) => {
        this.showToast('Erreur lors de la mise à jour de la progression', 'error');
      }
    });
  }

  deleteVideo(video: VideoResponse): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette vidéo ?')) {
      this.videoService.delete(video.id).subscribe({
        next: () => {
          this.showToast('Vidéo supprimée avec succès', 'success');
          this.loadVideoProjects();
        },
        error: (err) => {
          this.showToast('Erreur lors de la suppression de la vidéo', 'error');
        }
      });
    }
  }

  // ── Réalisations Management ──
  createRealisation(): void {
    this.showRealisationForm = true;
  }

  submitRealisation(): void {
    if (this.realisationForm.invalid || this.isSubmitting) return;
    
    this.isSubmitting = true;
    const formData = this.realisationForm.value;
    
    const realisationRequest: CreateRealisationRequest = {
      clubId: 1, // TODO: Get from current user's club
      title: formData.title!,
      description: formData.description!,
      date: formData.date!,
      images: [formData.mainImageUrl!], // Utiliser la première image comme image principale
      videos: []
    };

    this.realisationService.createRealisation(realisationRequest).subscribe({
      next: (realisation) => {
        this.showToast('Réalisation créée avec succès', 'success');
        this.showRealisationForm = false;
        this.realisationForm.reset();
        this.isSubmitting = false;
        this.loadRealisations();
      },
      error: (err) => {
        this.showToast('Erreur lors de la création de la réalisation', 'error');
        this.isSubmitting = false;
      }
    });
  }

  cancelRealisationForm(): void {
    this.showRealisationForm = false;
    this.realisationForm.reset();
  }

  editRealisation(realisation: Realisation): void {
    this.showToast('Fonctionnalité d\'édition de réalisation en cours', 'success');
  }

  deleteRealisation(realisation: Realisation): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette réalisation ?')) {
      this.realisationService.deleteRealisation(realisation.id).subscribe({
        next: () => {
          this.showToast('Réalisation supprimée avec succès', 'success');
          this.loadRealisations();
        },
        error: (err) => {
          this.showToast('Erreur lors de la suppression de la réalisation', 'error');
        }
      });
    }
  }

  // ── Utility Methods ──
  private showToast(message: string, type: 'success' | 'error'): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    
    this.toast = { message, type };
    this.toastTimer = setTimeout(() => {
      this.toast = null;
    }, 3000);
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  }

  getPlatformIcon(platform: string): string {
    const icons: { [key: string]: string } = {
      'FACEBOOK': 'facebook-f',
      'INSTAGRAM': 'instagram',
      'LINKEDIN': 'linkedin-in',
      'TWITTER': 'twitter'
    };
    return icons[platform] || 'globe';
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'PUBLISHED': 'published',
      'DRAFT': 'draft',
      'SCHEDULED': 'scheduled'
    };
    return classes[status] || 'draft';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'PUBLISHED': 'Publié',
      'DRAFT': 'Brouillon',
      'SCHEDULED': 'Planifié'
    };
    return labels[status] || 'Brouillon';
  }

  getVideoStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'COMPLETED': 'completed',
      'IN_PRODUCTION': 'in-production',
      'EDITING': 'editing',
      'PLANNING': 'planning'
    };
    return classes[status] || 'planning';
  }

  getVideoStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'COMPLETED': 'Terminé',
      'IN_PRODUCTION': 'En production',
      'EDITING': 'Montage',
      'PLANNING': 'Planification'
    };
    return labels[status] || 'Planification';
  }

  // Helper methods for video timeline
  getTimelineClass(timeline: string | undefined): string {
    return timeline ? 'completed' : 'pending';
  }

  isTimelineComplete(timeline: string | undefined): boolean {
    return timeline !== undefined && timeline.trim() !== '';
  }
}
