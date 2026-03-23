import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MediaService, MediaItem, MediaUploadRequest, UploadProgress } from '../../core/services/media.service';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { GalleryService, GalleryItem, CreateGalleryRequest } from '../../core/services/gallery.service';

@Component({
  selector: 'app-enhanced-media-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="enhanced-media-manager">
      <div class="manager-header">
        <h1>📸 Gestionnaire de Médias</h1>
        <button class="btn-primary" (click)="showUploadModal = true">
          <i class="fas fa-upload"></i> Ajouter un média
        </button>
      </div>

      <!-- Upload Modal -->
      @if (showUploadModal) {
        <div class="modal-overlay" (click)="closeUploadModal()">
          <div class="modal-content large" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <h3>Ajouter un média</h3>
              <button class="close-btn" (click)="closeUploadModal()">&times;</button>
            </div>
            
            <form [formGroup]="uploadForm" (ngSubmit)="onSubmit()" class="upload-form">
              <!-- File Upload Section -->
              <div class="upload-section">
                <div class="file-upload-area" 
                     [class.drag-over]="isDragOver"
                     (drop)="onDrop($event)" 
                     (dragover)="onDragOver($event)" 
                     (dragleave)="onDragLeave($event)"
                     (click)="fileInput.click()">
                  
                  @if (!selectedFile) {
                    <div class="upload-placeholder">
                      <i class="fas fa-cloud-upload-alt"></i>
                      <p>Glissez un fichier ou cliquez pour choisir</p>
                      <small>Images: JPG, PNG, WEBP | Vidéos: MP4, MOV (max 50MB)</small>
                    </div>
                  } @else {
                    <div class="file-preview">
                      @if (selectedFile.type.startsWith('image/')) {
                        <img [src]="previewUrl" [alt]="selectedFile.name">
                      } @else {
                        <video [src]="previewUrl" controls></video>
                      }
                      <div class="file-info">
                        <span class="file-name">{{ selectedFile.name }}</span>
                        <span class="file-size">{{ formatFileSize(selectedFile.size) }}</span>
                        <button type="button" class="remove-file" (click)="removeFile()">
                          <i class="fas fa-times"></i>
                        </button>
                      </div>
                    </div>
                  }
                  
                  <input type="file" 
                         #fileInput 
                         (change)="onFileSelect($event)" 
                         accept="image/*,video/*" 
                         class="hidden">
                </div>
              </div>

              <!-- Media Details -->
              <div class="form-row">
                <div class="form-group">
                  <label>Titre *</label>
                  <input type="text" formControlName="title" placeholder="Entrez un titre">
                </div>
                <div class="form-group">
                  <label>Type de média</label>
                  <input type="text" [value]="selectedFile?.type?.startsWith('image/') ? 'Image' : 'Vidéo'" readonly class="readonly">
                </div>
              </div>

              <div class="form-group">
                <label>Description</label>
                <textarea formControlName="description" rows="3" placeholder="Décrivez ce média..."></textarea>
              </div>

              <!-- Target Location Selection -->
              <div class="form-group">
                <label>Où publier ce média ? *</label>
                <select formControlName="targetLocation" (change)="onTargetLocationChange()" class="target-select">
                  <option value="">Sélectionnez une destination</option>
                  <option value="HOME">🏠 Page d'accueil</option>
                  <option value="CLUB">🏛️ Club spécifique</option>
                  <option value="EVENT">📅 Événement spécifique</option>
                </select>
              </div>

              <!-- Conditional Target Selection -->
              @if (uploadForm.get('targetLocation')?.value === 'CLUB') {
                <div class="form-group">
                  <label>Club *</label>
                  <select formControlName="targetClubId" class="club-select">
                    <option value="">Sélectionnez un club</option>
                    @for (club of clubs; track club.id) {
                      <option [value]="club.id">{{ club.name }}</option>
                    }
                  </select>
                </div>
              }

              @if (uploadForm.get('targetLocation')?.value === 'EVENT') {
                <div class="form-group">
                  <label>Événement *</label>
                  <select formControlName="targetEventId" class="event-select">
                    <option value="">Sélectionnez un événement</option>
                    @for (event of events; track event.id) {
                      <option [value]="event.id">{{ event.title }} - {{ formatDate(event.date) }}</option>
                    }
                  </select>
                </div>
              }

              <!-- Additional Options -->
              <div class="form-row">
                <div class="form-group">
                  <label>Tags (séparés par des virgules)</label>
                  <input type="text" formControlName="tags" placeholder="sport, événement, 2024...">
                </div>
                <div class="form-group checkbox-group">
                  <label class="checkbox-label">
                    <input type="checkbox" formControlName="isFeatured">
                    <span class="checkmark"></span>
                    Mettre en avant
                  </label>
                </div>
              </div>

              <!-- Progress Bar -->
              @if (uploadProgress > 0) {
                <div class="upload-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="uploadProgress"></div>
                  </div>
                  <span class="progress-text">{{ uploadProgress }}%</span>
                </div>
              }

              <!-- Form Actions -->
              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeUploadModal()">Annuler</button>
                <button type="submit" class="btn-primary" [disabled]="!selectedFile || uploadForm.invalid || isUploading">
                  @if (isUploading) {
                    <i class="fas fa-spinner fa-spin"></i> Upload en cours...
                  } @else {
                    <i class="fas fa-upload"></i> Uploader le média
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Media Grid -->
      <div class="media-grid-section">
        <div class="section-header">
          <h2>Tous les médias</h2>
          <div class="filter-tabs">
            <button class="filter-tab" 
                    [class.active]="activeFilter === 'ALL'" 
                    (click)="activeFilter = 'ALL'">Tous</button>
            <button class="filter-tab" 
                    [class.active]="activeFilter === 'HOME'" 
                    (click)="activeFilter = 'HOME'">Accueil</button>
            <button class="filter-tab" 
                    [class.active]="activeFilter === 'CLUB'" 
                    (click)="activeFilter = 'CLUB'">Clubs</button>
            <button class="filter-tab" 
                    [class.active]="activeFilter === 'EVENT'" 
                    (click)="activeFilter = 'EVENT'">Événements</button>
            <button class="filter-tab" 
                    [class.active]="activeFilter === 'FEATURED'" 
                    (click)="activeFilter = 'FEATURED'">Mis en avant</button>
          </div>
        </div>

        @if (loading) {
          <div class="loading-state">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Chargement des médias...</p>
          </div>
        } @else if (filteredMedia.length === 0) {
          <div class="empty-state">
            <i class="fas fa-images"></i>
            <p>Aucun média trouvé</p>
          </div>
        } @else {
          <div class="media-grid">
            @for (item of filteredMedia; track item.id) {
              <div class="media-card">
                <div class="media-preview">
                  @if (item.mediaType === 'IMAGE') {
                    <img [src]="item.fileUrl" [alt]="item.title">
                  } @else {
                    <video [src]="item.fileUrl" controls></video>
                  }
                  @if (item.isFeatured) {
                    <div class="featured-badge">
                      <i class="fas fa-star"></i>
                    </div>
                  }
                </div>
                
                <div class="media-info">
                  <h3>{{ item.title }}</h3>
                  <p class="media-description">{{ item.description | slice:0:100 }}...</p>
                  
                  <div class="media-meta">
                    <span class="target-badge {{ item.targetLocation.toLowerCase() }}">
                      @switch (item.targetLocation) {
                        @case ('HOME') { 🏠 Accueil }
                        @case ('CLUB') { 🏛️ Club }
                        @case ('EVENT') { 📅 Événement }
                      }
                    </span>
                    <span class="media-type-badge {{ item.mediaType.toLowerCase() }}">
                      @if (item.mediaType === 'IMAGE') { 📸 Image } @else { 🎥 Vidéo }
                    </span>
                  </div>
                  
                  <div class="media-stats">
                    <span><i class="fas fa-eye"></i> {{ item.viewCount }} vues</span>
                    <span><i class="fas fa-calendar"></i> {{ formatDate(item.createdAt) }}</span>
                  </div>
                  
                  <div class="media-actions">
                    <button class="btn-sm btn-primary" (click)="editMedia(item)" title="Modifier">
                      <i class="fas fa-edit"></i>
                    </button>
                    @if (!item.isFeatured) {
                      <button class="btn-sm btn-warning" (click)="featureMedia(item)" title="Mettre en avant">
                        <i class="fas fa-star"></i>
                      </button>
                    } @else {
                      <button class="btn-sm btn-secondary" (click)="unfeatureMedia(item)" title="Retirer des vedettes">
                        <i class="fas fa-star-half-alt"></i>
                      </button>
                    }
                    <button class="btn-sm btn-danger" (click)="deleteMedia(item)" title="Supprimer">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .enhanced-media-manager {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .manager-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 16px;
      color: white;
    }

    .manager-header h1 {
      margin: 0;
      font-size: 2rem;
      font-weight: 700;
    }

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
    }

    .modal-content {
      background: white;
      border-radius: 16px;
      padding: 0;
      max-width: 700px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    }

    .modal-content.large {
      max-width: 900px;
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
      color: #333;
      font-size: 1.5rem;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      color: #666;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 50%;
      transition: all 0.2s ease;
    }

    .close-btn:hover {
      background: #f8f9fa;
      color: #333;
    }

    .upload-form {
      padding: 1.5rem;
    }

    .upload-section {
      margin-bottom: 1.5rem;
    }

    .file-upload-area {
      border: 3px dashed #ddd;
      border-radius: 12px;
      padding: 2rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      background: #fafafa;
    }

    .file-upload-area:hover,
    .file-upload-area.drag-over {
      border-color: #667eea;
      background: #f0f4ff;
    }

    .upload-placeholder {
      color: #666;
    }

    .upload-placeholder i {
      font-size: 3rem;
      margin-bottom: 1rem;
      display: block;
    }

    .file-preview {
      position: relative;
    }

    .file-preview img,
    .file-preview video {
      max-width: 100%;
      max-height: 300px;
      border-radius: 8px;
    }

    .file-info {
      position: absolute;
      top: 10px;
      right: 10px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 0.5rem;
      border-radius: 6px;
      font-size: 0.9rem;
    }

    .remove-file {
      position: absolute;
      top: -10px;
      right: -10px;
      background: #dc3545;
      color: white;
      border: none;
      border-radius: 50%;
      width: 30px;
      height: 30px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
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

    .form-group input,
    .form-group textarea,
    .form-group select {
      width: 100%;
      padding: 0.75rem;
      border: 2px solid #e9ecef;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
    }

    .form-group input:focus,
    .form-group textarea:focus,
    .form-group select:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .readonly {
      background: #f8f9fa;
      color: #666;
    }

    .target-select,
    .club-select,
    .event-select {
      appearance: none;
      background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpath d='m6 9 6 6-6'/%3e%3c/svg%3e");
      background-repeat: no-repeat;
      background-position: right 0.7rem center;
      background-size: 1.2rem;
      padding-right: 2.5rem;
    }

    .checkbox-group {
      display: flex;
      align-items: center;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      cursor: pointer;
      position: relative;
    }

    .checkbox-label input[type="checkbox"] {
      position: absolute;
      opacity: 0;
      cursor: pointer;
    }

    .checkmark {
      width: 20px;
      height: 20px;
      border: 2px solid #ddd;
      border-radius: 4px;
      margin-right: 0.5rem;
      position: relative;
      transition: all 0.3s ease;
    }

    .checkbox-label input[type="checkbox"]:checked + .checkmark {
      background: #667eea;
      border-color: #667eea;
    }

    .checkbox-label input[type="checkbox"]:checked + .checkmark::after {
      content: '✓';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: white;
      font-size: 0.8rem;
    }

    .upload-progress {
      margin: 1.5rem 0;
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #667eea, #764ba2);
      transition: width 0.3s ease;
    }

    .progress-text {
      display: block;
      text-align: center;
      margin-top: 0.5rem;
      font-weight: 600;
      color: #667eea;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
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

    .media-grid-section {
      margin-top: 2rem;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 12px;
    }

    .filter-tabs {
      display: flex;
      gap: 0.5rem;
    }

    .filter-tab {
      background: white;
      border: 2px solid #e9ecef;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-weight: 500;
    }

    .filter-tab.active {
      background: #667eea;
      color: white;
      border-color: #667eea;
    }

    .media-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .media-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .media-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
    }

    .media-preview {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .media-preview img,
    .media-preview video {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .featured-badge {
      position: absolute;
      top: 10px;
      left: 10px;
      background: #ffc107;
      color: #333;
      padding: 0.25rem 0.5rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .media-info {
      padding: 1rem;
    }

    .media-info h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
      color: #333;
    }

    .media-description {
      color: #666;
      margin: 0 0 1rem 0;
      line-height: 1.5;
    }

    .media-meta {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .target-badge,
    .media-type-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .target-badge.home,
    .media-type-badge.image {
      background: #e3f2fd;
      color: #1976d2;
    }

    .target-badge.club,
    .media-type-badge.video {
      background: #fff3cd;
      color: #856404;
    }

    .target-badge.event {
      background: #d1ecf1;
      color: #0c5460;
    }

    .target-badge.featured {
      background: #ffeaa7;
      color: #d63031;
    }

    .media-stats {
      display: flex;
      justify-content: space-between;
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 1rem;
    }

    .media-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-sm {
      padding: 0.5rem 0.75rem;
      border: none;
      border-radius: 6px;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-warning {
      background: #ffc107;
      color: #333;
    }

    .btn-danger {
      background: #dc3545;
      color: white;
    }

    .loading-state,
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .loading-state i,
    .empty-state i {
      font-size: 3rem;
      margin-bottom: 1rem;
      display: block;
    }

    .hidden {
      display: none;
    }

    @media (max-width: 768px) {
      .enhanced-media-manager {
        padding: 1rem;
      }

      .manager-header {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .media-grid {
        grid-template-columns: 1fr;
      }

      .filter-tabs {
        flex-wrap: wrap;
      }
    }
  `]
})
export class EnhancedMediaManagerComponent implements OnInit {
  private mediaService = inject(MediaService);
  private clubService = inject(ClubService);
  private galleryService = inject(GalleryService);
  private fb = inject(FormBuilder);

  showUploadModal = false;
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isDragOver = false;
  isUploading = false;
  uploadProgress = 0;
  loading = false;
  activeFilter: 'ALL' | 'HOME' | 'CLUB' | 'EVENT' | 'FEATURED' = 'ALL';

  mediaItems: MediaItem[] = [];
  galleryItems: GalleryItem[] = [];
  clubs: ClubResponse[] = [];

  uploadForm: FormGroup;
  addPhotoForm: FormGroup;

  ngOnInit(): void {
    this.uploadForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      targetLocation: ['', Validators.required],
      targetClubId: [null],
      targetEventId: [null],
      tags: [''],
      isFeatured: [false]
    });

    this.addPhotoForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      fileUrl: ['', Validators.required],
      fileType: ['IMAGE']
    });

    this.loadMedia();
    this.loadClubs();
    this.loadGalleryImages();
  }

  loadMedia(): void {
    this.loading = true;
    this.mediaService.getAllMedia().subscribe({
      next: (items) => {
        this.mediaItems = items;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadClubs(): void {
    this.clubService.getClubs().subscribe({
      next: (clubs: ClubResponse[]) => {
        this.clubs = clubs;
      }
    });
  }

  loadGalleryImages(): void {
    // Get clubId from current user (assuming it's stored in localStorage)
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const clubId = user?.clubId || 1; // Default to 1 for WEBEST
    
    this.galleryService.getImages(clubId).subscribe({
      next: (items: GalleryItem[]) => {
        this.galleryItems = items;
        console.log('✅ Gallery Images loaded:', items.length);
      },
      error: (e) => {
        console.error('❌ Error loading gallery:', e);
      }
    });
  }

  get filteredMedia(): MediaItem[] {
    switch (this.activeFilter) {
      case 'HOME':
        return this.mediaItems.filter(item => item.targetLocation === 'HOME');
      case 'CLUB':
        return this.mediaItems.filter(item => item.targetLocation === 'CLUB');
      case 'EVENT':
        return this.mediaItems.filter(item => item.targetLocation === 'EVENT');
      case 'FEATURED':
        return this.mediaItems.filter(item => item.isFeatured);
      default:
        return this.mediaItems;
    }
  }

  onFileSelect(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.processFile(file);
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = false;
    const file = event.dataTransfer?.files[0];
    if (file) {
      this.processFile(file);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(): void {
    this.isDragOver = false;
  }

  processFile(file: File): void {
    this.selectedFile = file;
    this.createPreview(file);
  }

  createPreview(file: File): void {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.previewUrl = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeFile(): void {
    this.selectedFile = null;
    this.previewUrl = null;
  }

  onTargetLocationChange(): void {
    // Reset target selections when location changes
    this.uploadForm.patchValue({
      targetClubId: null,
      targetEventId: null
    });
  }

  onSubmit(): void {
    if (!this.selectedFile || this.uploadForm.invalid) return;

    this.isUploading = true;
    this.uploadProgress = 0;

    const request: MediaUploadRequest = {
      title: this.uploadForm.value.title!,
      description: this.uploadForm.value.description || '',
      targetLocation: this.uploadForm.value.targetLocation!,
      targetClubId: this.uploadForm.value.targetClubId,
      targetEventId: this.uploadForm.value.targetEventId,
      tags: this.uploadForm.value.tags?.split(',').map(tag => tag.trim()).filter(tag => tag) || [],
      isFeatured: this.uploadForm.value.isFeatured || false
    };

    this.mediaService.uploadMediaWithProgress(this.selectedFile, request).subscribe({
      next: (result) => {
        if (result.progress) {
          this.uploadProgress = result.progress.progress;
        } else if (result.item) {
          this.mediaItems.unshift(result.item);
          this.closeUploadModal();
          this.resetForm();
        }
      },
      error: () => {
        this.isUploading = false;
      },
      complete: () => {
        this.isUploading = false;
      }
    });
  }

  editMedia(item: MediaItem): void {
    // TODO: Implement edit modal
    console.log('Edit media:', item);
  }

  featureMedia(item: MediaItem): void {
    this.mediaService.featureMedia(item.id).subscribe({
      next: (updatedItem: MediaItem) => {
        const index = this.mediaItems.findIndex(m => m.id === item.id);
        if (index !== -1) {
          this.mediaItems[index] = updatedItem;
        }
      }
    });
  }

  unfeatureMedia(item: MediaItem): void {
    this.mediaService.unfeatureMedia(item.id).subscribe({
      next: (updatedItem: MediaItem) => {
        const index = this.mediaItems.findIndex(m => m.id === item.id);
        if (index !== -1) {
          this.mediaItems[index] = updatedItem;
        }
      }
    });
  }

  deleteMedia(item: MediaItem): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce média ?')) {
      this.mediaService.deleteMedia(item.id).subscribe({
        next: () => {
          this.mediaItems = this.mediaItems.filter(m => m.id !== item.id);
        }
      });
    }
  }

  closeUploadModal(): void {
    this.showUploadModal = false;
    this.resetForm();
  }

  resetForm(): void {
    this.uploadForm.reset();
    this.selectedFile = null;
    this.previewUrl = null;
    this.uploadProgress = 0;
    this.isUploading = false;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  formatDate(dateString: string): string {
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  }
}
