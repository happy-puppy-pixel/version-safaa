import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, FormGroup } from '@angular/forms';
import { EventService, EventResponse } from '../../core/services/event.service';

// Interfaces pour les fonctionnalités média
interface SocialPost {
  id: number;
  platform: 'facebook' | 'instagram' | 'linkedin' | 'twitter';
  title: string;
  content: string;
  image?: string;
  stats: {
    likes: number;
    comments: number;
    shares: number;
    views?: number;
  };
  date: Date;
  status: 'published' | 'scheduled' | 'draft';
}

interface VideoProject {
  id: number;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  status: 'planning' | 'in-production' | 'editing' | 'completed';
  progress: number;
  timeline: {
    scenario: boolean;
    shooting: boolean;
    editing: boolean;
    finalization: boolean;
  };
  createdAt: Date;
}

interface Campaign {
  id: number;
  name: string;
  description: string;
  status: 'active' | 'upcoming' | 'completed';
  metrics: {
    objective: number;
    applications: number;
    daysRemaining: number;
  };
  createdAt: Date;
}

interface BrandingAsset {
  id: number;
  type: 'logo' | 'color' | 'template' | 'typography';
  name: string;
  value: string;
  lastUpdated: Date;
}

@Component({
  selector: 'app-media-manager-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './media-manager-dashboard.component.html',
  styleUrls: ['./media-manager-dashboard.component.css']
})
export class MediaManagerDashboardComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly eventService = inject(EventService);
  private readonly fb = inject(FormBuilder);

  // États
  activeTab = 'events';
  isLoadingEvents = false;
  isCreatingEvent = false;
  isEditingEvent = false;
  editingEventId: number | null = null;
  isCreatingSocialPost = false;
  isCreatingVideoProject = false;
  isCreatingCampaign = false;

  // Données dynamiques
  createdEvents: any[] = [];
  socialPosts: SocialPost[] = [];
  videoProjects: VideoProject[] = [];
  campaigns: Campaign[] = [];
  brandingAssets: BrandingAsset[] = [];
  
  // Statistiques dynamiques
  socialStats = {
    facebook: { followers: 2847, trend: '+12.5%' },
    instagram: { followers: 1523, trend: '+8.3%' },
    linkedin: { followers: 892, trend: '+15.7%' },
    twitter: { followers: 456, trend: '-2.1%' }
  };
  
  videoStats = {
    totalVideos: 24,
    totalViews: 45200,
    totalDuration: '8h 42m',
    engagementRate: 92
  };

  clubs = [
    { id: 1, name: 'ENACTUS' },
    { id: 2, name: 'WebEST' },
    { id: 3, name: 'FEYSA' },
    { id: 4, name: 'ELITE' }
  ];

  // Formulaires
  eventForm: FormGroup;
  socialPostForm: FormGroup;
  videoProjectForm: FormGroup;
  campaignForm: FormGroup;

  constructor() {
    this.eventForm = this.fb.group({
      title: [''],
      description: [''],
      date: [''],
      location: [''],
      category: ['workshop'],
      clubId: [1],
      capacity: [50]
    });

    this.socialPostForm = this.fb.group({
      platform: ['facebook'],
      title: [''],
      content: [''],
      scheduledDate: [''],
      image: ['']
    });

    this.videoProjectForm = this.fb.group({
      title: [''],
      description: [''],
      category: ['presentation'],
      estimatedDuration: ['']
    });

    this.campaignForm = this.fb.group({
      name: [''],
      description: [''],
      objective: [100],
      startDate: [''],
      endDate: ['']
    });
  }

  ngOnInit(): void {
    this.loadEvents();
    this.loadSocialPosts();
    this.loadVideoProjects();
    this.loadCampaigns();
    this.loadBrandingAssets();
  }

  ngOnDestroy(): void {
    // Nettoyage si nécessaire
  }

  // ── CHARGEMENT DES DONNÉES ──
  loadEvents(): void {
    this.isLoadingEvents = true;
    this.eventService.getAll(0, 100).subscribe({
      next: (response) => {
        this.createdEvents = response.content.map(event => ({
          id: event.id,
          title: event.title,
          description: event.description,
          date: event.startDate,
          location: event.location,
          category: event.type,
          clubId: event.clubId,
          capacity: event.maxParticipants
        }));
        this.isLoadingEvents = false;
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des événements:', error);
        this.isLoadingEvents = false;
        // Données mockées en cas d'erreur
        this.createdEvents = [
          {
            id: 1,
            title: 'Workshop Angular 2024',
            description: 'Formation sur Angular 17 et les nouvelles fonctionnalités.',
            date: '2024-03-15T10:00:00Z',
            location: 'Salle A1 - ESTN',
            category: 'workshop',
            clubId: 1,
            capacity: 50
          }
        ];
      }
    });
  }

  loadSocialPosts(): void {
    // Simuler le chargement des publications
    this.socialPosts = [
      {
        id: 1,
        platform: 'facebook',
        title: '🎉 Nouveau workshop organisé par WebEST !',
        content: 'Venez nombreux découvrir les dernières technologies web et les meilleures pratiques de développement...',
        image: 'https://via.placeholder.com/400x200/4299e1/ffffff?text=Workshop+WebEST',
        stats: { likes: 245, comments: 42, shares: 18, views: 1200 },
        date: new Date(Date.now() - 2 * 60 * 60 * 1000),
        status: 'published'
      },
      {
        id: 2,
        platform: 'instagram',
        title: '📸 Journée portes ouvertes ESTN',
        content: 'Merci à tous les visiteurs d\'hier ! N\'hésitez pas à nous rejoindre pour notre prochaine session...',
        stats: { likes: 189, comments: 28, shares: 12 },
        date: new Date(Date.now() - 5 * 60 * 60 * 1000),
        status: 'published'
      },
      {
        id: 3,
        platform: 'linkedin',
        title: '🚀 Recrutement : Rejoignez notre équipe !',
        content: 'Nous recherchons des étudiants passionnés pour renforcer nos équipes de développement...',
        stats: { likes: 67, comments: 15, shares: 8 },
        date: new Date(Date.now() - 24 * 60 * 60 * 1000),
        status: 'published'
      }
    ];
  }

  loadVideoProjects(): void {
    this.videoProjects = [
      {
        id: 1,
        title: 'Présentation ESTN 2024',
        description: 'Présentation institutionnelle complète des clubs et activités de l\'ESTN pour l\'année 2024.',
        thumbnail: 'https://via.placeholder.com/400x225/4299e1/ffffff?text=Présentation+ESTN+2024',
        duration: '12:34',
        status: 'in-production',
        progress: 75,
        timeline: { scenario: true, shooting: true, editing: true, finalization: false },
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      },
      {
        id: 2,
        title: 'Workshop Angular Complet',
        description: 'Enregistrement complet du workshop sur Angular 17 avec tous les exercices pratiques.',
        thumbnail: 'https://via.placeholder.com/400x225/38a169/ffffff?text=Workshop+Angular',
        duration: '08:45',
        status: 'editing',
        progress: 45,
        timeline: { scenario: true, shooting: true, editing: false, finalization: false },
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
      },
      {
        id: 3,
        title: 'Événement Sportif Annuel',
        description: 'Couverture complète de l\'événement sportif annuel avec interviews et moments forts.',
        thumbnail: 'https://via.placeholder.com/400x225/ed8936/ffffff?text=Événement+Sportif',
        duration: '15:20',
        status: 'planning',
        progress: 10,
        timeline: { scenario: true, shooting: false, editing: false, finalization: false },
        createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000)
      }
    ];
  }

  loadCampaigns(): void {
    this.campaigns = [
      {
        id: 1,
        name: 'Recrutement 2024',
        description: 'Campagne de recrutement pour les nouveaux membres des clubs',
        status: 'active',
        metrics: { objective: 150, applications: 127, daysRemaining: 15 },
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      },
      {
        id: 2,
        name: 'Lancement Event Tech',
        description: 'Promotion du grand événement technologique annuel',
        status: 'upcoming',
        metrics: { objective: 200, applications: 0, daysRemaining: 30 },
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    ];
  }

  loadBrandingAssets(): void {
    this.brandingAssets = [
      { id: 1, type: 'logo', name: 'Logo Principal', value: 'estn-logo-primary', lastUpdated: new Date() },
      { id: 2, type: 'color', name: 'Bleu Principal', value: '#4299e1', lastUpdated: new Date() },
      { id: 3, type: 'template', name: 'Affiche Événement', value: 'event-poster-template', lastUpdated: new Date() },
      { id: 4, type: 'typography', name: 'Inter', value: 'Inter, sans-serif', lastUpdated: new Date() }
    ];
  }

  // ── FONCTIONNALITÉS ÉVÉNEMENTS ──
  createEvent(): void {
    this.isCreatingEvent = true;
    this.isEditingEvent = false;
    this.editingEventId = null;
    this.eventForm.reset({
      title: '',
      description: '',
      date: '',
      location: '',
      category: 'workshop',
      clubId: 1,
      capacity: 50
    });
  }

  editEvent(event: any): void {
    this.isEditingEvent = true;
    this.isCreatingEvent = false;
    this.editingEventId = event.id;
    
    this.eventForm.patchValue({
      title: event.title,
      description: event.description,
      date: event.date,
      location: event.location,
      category: event.category,
      clubId: event.clubId,
      capacity: event.capacity
    });
  }

  deleteEvent(event: any): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'événement "${event.title}" ?`)) {
      if (event.id) {
        this.eventService.delete(event.id).subscribe({
          next: () => {
            this.createdEvents = this.createdEvents.filter(e => e.id !== event.id);
            alert('Événement supprimé avec succès!');
          },
          error: (error: any) => {
            console.error('Erreur lors de la suppression:', error);
            alert('Erreur lors de la suppression de l\'événement');
          }
        });
      } else {
        // Pour les événements mockés
        this.createdEvents = this.createdEvents.filter(e => e.id !== event.id);
        alert('Événement supprimé avec succès!');
      }
    }
  }

  submitEvent(): void {
    if (this.eventForm.invalid) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const formData = this.eventForm.value;
    const eventData = {
      title: formData.title,
      description: formData.description,
      startDate: new Date(formData.date).toISOString(),
      endDate: new Date(formData.date).toISOString(),
      location: formData.location,
      type: formData.category,
      clubId: formData.clubId,
      maxParticipants: formData.capacity,
      memberPrice: 0,
      nonMemberPrice: 0
    };

    if (this.isEditingEvent && this.editingEventId) {
      // Mode édition
      this.eventService.update(this.editingEventId, eventData).subscribe({
        next: (updatedEvent) => {
          const index = this.createdEvents.findIndex(e => e.id === this.editingEventId);
          if (index !== -1) {
            this.createdEvents[index] = {
              ...this.createdEvents[index],
              ...updatedEvent,
              date: updatedEvent.startDate
            };
          }
          alert('Événement modifié avec succès!');
          this.resetEventForm();
        },
        error: (error: any) => {
          console.error('Erreur lors de la modification:', error);
          alert('Erreur lors de la modification de l\'événement');
        }
      });
    } else {
      // Mode création
      this.eventService.create(eventData).subscribe({
        next: (newEvent) => {
          this.createdEvents.unshift({
            id: newEvent.id,
            title: newEvent.title,
            description: newEvent.description,
            date: newEvent.startDate,
            location: newEvent.location,
            category: newEvent.type,
            clubId: newEvent.clubId,
            capacity: newEvent.maxParticipants
          });
          alert('Événement créé avec succès!');
          this.resetEventForm();
        },
        error: (error: any) => {
          console.error('Erreur lors de la création:', error);
          alert('Erreur lors de la création de l\'événement');
        }
      });
    }
  }

  cancelEvent(): void {
    this.resetEventForm();
  }

  resetEventForm(): void {
    this.isCreatingEvent = false;
    this.isEditingEvent = false;
    this.editingEventId = null;
    this.eventForm.reset();
  }

  // ── FONCTIONNALITÉS RÉSEAUX SOCIAUX ──
  showCreateSocialPostForm(): void {
    this.isCreatingSocialPost = true;
    this.socialPostForm.reset({
      platform: 'facebook',
      title: '',
      content: '',
      scheduledDate: '',
      image: ''
    });
  }

  createSocialPost(): void {
    if (this.socialPostForm.invalid) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const formData = this.socialPostForm.value;
    const newPost: SocialPost = {
      id: Date.now(),
      platform: formData.platform,
      title: formData.title,
      content: formData.content,
      image: formData.image,
      stats: { likes: 0, comments: 0, shares: 0 },
      date: formData.scheduledDate ? new Date(formData.scheduledDate) : new Date(),
      status: formData.scheduledDate ? 'scheduled' : 'published'
    };

    this.socialPosts.unshift(newPost);
    this.cancelSocialPost();
    alert('Publication créée avec succès!');
  }

  editSocialPost(post: SocialPost): void {
    this.showCreateSocialPostForm();
    this.socialPostForm.patchValue({
      platform: post.platform,
      title: post.title,
      content: post.content,
      image: post.image || '',
      scheduledDate: post.date.toISOString().split('T')[0]
    });
  }

  deleteSocialPost(post: SocialPost): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer cette publication?`)) {
      this.socialPosts = this.socialPosts.filter(p => p.id !== post.id);
      alert('Publication supprimée avec succès!');
    }
  }

  duplicateSocialPost(post: SocialPost): void {
    const duplicatedPost: SocialPost = {
      ...post,
      id: Date.now(),
      title: `${post.title} (copie)`,
      stats: { likes: 0, comments: 0, shares: 0 },
      date: new Date(),
      status: 'draft'
    };
    this.socialPosts.unshift(duplicatedPost);
    alert('Publication dupliquée avec succès!');
  }

  cancelSocialPost(): void {
    this.isCreatingSocialPost = false;
    this.socialPostForm.reset();
  }

  // ── FONCTIONNALITÉS VIDÉO ──
  showCreateVideoProjectForm(): void {
    this.isCreatingVideoProject = true;
    this.videoProjectForm.reset({
      title: '',
      description: '',
      category: 'presentation',
      estimatedDuration: ''
    });
  }

  createVideoProject(): void {
    if (this.videoProjectForm.invalid) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const formData = this.videoProjectForm.value;
    const newProject: VideoProject = {
      id: Date.now(),
      title: formData.title,
      description: formData.description,
      thumbnail: `https://via.placeholder.com/400x225/4299e1/ffffff?text=${encodeURIComponent(formData.title)}`,
      duration: formData.estimatedDuration || '00:00',
      status: 'planning',
      progress: 0,
      timeline: { scenario: false, shooting: false, editing: false, finalization: false },
      createdAt: new Date()
    };

    this.videoProjects.unshift(newProject);
    this.cancelVideoProject();
    alert('Projet vidéo créé avec succès!');
  }

  continueProject(project: VideoProject): void {
    // Simuler l'avancement du projet
    const newProgress = Math.min(project.progress + 25, 100);
    this.updateProjectProgress(project, newProgress);
  }

  previewProject(project: VideoProject): void {
    alert(`Aperçu du projet: ${project.title}`);
  }

  getProjectStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'planning': 'Planification',
      'in-production': 'En production',
      'editing': 'Montage',
      'completed': 'Terminé'
    };
    return labels[status] || status;
  }

  getProjectActionLabel(status: string): string {
    const labels: Record<string, string> = {
      'planning': 'Démarrer',
      'in-production': 'Continuer',
      'editing': 'Continuer',
      'completed': 'Voir'
    };
    return labels[status] || 'Continuer';
  }

  cancelVideoProject(): void {
    this.isCreatingVideoProject = false;
    this.videoProjectForm.reset();
  }

  updateProjectProgress(project: VideoProject, newProgress: number): void {
    const projectIndex = this.videoProjects.findIndex(p => p.id === project.id);
    if (projectIndex !== -1) {
      this.videoProjects[projectIndex].progress = newProgress;
      
      // Mettre à jour le statut en fonction du progrès
      if (newProgress === 0) {
        this.videoProjects[projectIndex].status = 'planning';
      } else if (newProgress < 50) {
        this.videoProjects[projectIndex].status = 'in-production';
      } else if (newProgress < 90) {
        this.videoProjects[projectIndex].status = 'editing';
      } else {
        this.videoProjects[projectIndex].status = 'completed';
      }
    }
  }

  deleteVideoProject(project: VideoProject): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer ce projet vidéo?`)) {
      this.videoProjects = this.videoProjects.filter(p => p.id !== project.id);
      alert('Projet vidéo supprimé avec succès!');
    }
  }

  // ── FONCTIONNALITÉS CAMPAGNES ──
  showCreateCampaignForm(): void {
    this.isCreatingCampaign = true;
    this.campaignForm.reset({
      name: '',
      description: '',
      objective: 100,
      startDate: '',
      endDate: ''
    });
  }

  createCampaign(): void {
    if (this.campaignForm.invalid) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const formData = this.campaignForm.value;
    const newCampaign: Campaign = {
      id: Date.now(),
      name: formData.name,
      description: formData.description,
      status: 'upcoming',
      metrics: {
        objective: formData.objective,
        applications: 0,
        daysRemaining: Math.ceil((new Date(formData.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      },
      createdAt: new Date()
    };

    this.campaigns.unshift(newCampaign);
    this.cancelCampaign();
    alert('Campagne créée avec succès!');
  }

  startCampaign(campaign: Campaign): void {
    const campaignIndex = this.campaigns.findIndex(c => c.id === campaign.id);
    if (campaignIndex !== -1) {
      this.campaigns[campaignIndex].status = 'active';
      alert(`Campagne "${campaign.name}" démarrée avec succès!`);
    }
  }

  updateCampaignMetrics(campaign: Campaign): void {
    // Simuler la mise à jour des métriques
    const campaignIndex = this.campaigns.findIndex(c => c.id === campaign.id);
    if (campaignIndex !== -1) {
      this.campaigns[campaignIndex].metrics.applications += Math.floor(Math.random() * 5) + 1;
      alert('Métriques de la campagne mises à jour!');
    }
  }

  viewCampaignReport(campaign: Campaign): void {
    alert(`Rapport de la campagne: ${campaign.name}\nObjectif: ${campaign.metrics.objective}\nCandidatures: ${campaign.metrics.applications}\nProgression: ${this.calculateCampaignProgress(campaign)}%`);
  }

  calculateCampaignProgress(campaign: Campaign): number {
    return Math.round((campaign.metrics.applications / campaign.metrics.objective) * 100);
  }

  getActiveCampaigns(): Campaign[] {
    return this.campaigns.filter(c => c.status === 'active').slice(0, 3);
  }

  deleteCampaign(campaign: Campaign): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer cette campagne?`)) {
      this.campaigns = this.campaigns.filter(c => c.id !== campaign.id);
      alert('Campagne supprimée avec succès!');
    }
  }

  getCampaignStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'active': 'Active',
      'upcoming': 'À venir',
      'completed': 'Terminée'
    };
    return labels[status] || status;
  }

  cancelCampaign(): void {
    this.isCreatingCampaign = false;
    this.campaignForm.reset();
  }

  // ── UTILITAIRES ──
  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      'workshop': 'Workshop',
      'conference': 'Conférence',
      'social': 'Social',
      'competition': 'Compétition'
    };
    return labels[category] || category;
  }

  formatDate(date: string | Date): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatRelativeTime(date: Date): string {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'À l\'instant';
    if (diffInHours < 24) return `Il y a ${diffInHours} heure${diffInHours > 1 ? 's' : ''}`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `Il y a ${diffInDays} jour${diffInDays > 1 ? 's' : ''}`;
  }

  // ── NAVIGATION ──
  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  logout(): void {
    this.router.navigate(['/auth/login']);
  }
}
