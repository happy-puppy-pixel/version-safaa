import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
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
                  <img [src]="getClubImage(club.name)" [alt]="club.name" />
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
                    <span class="club-status active">Actif</span>
                  </div>
                  <p class="club-description">
                    {{ club.description || 'Découvrez ce club passionnant...' }}
                  </p>
                  <div class="club-actions">
                    <button 
                      class="btn-discover" 
                      (click)="discoverClub(club)"
                      [attr.aria-label]="'Découvrir ' + club.name">
                      <i class="fas fa-arrow-right"></i>
                      <span>Découvrir plus</span>
                    </button>
                    <button 
                      class="btn-join"
                      (click)="joinClub(club)"
                      [attr.aria-label]="'Rejoindre ' + club.name">
                      <i class="fas fa-plus"></i>
                      <span>Rejoindre</span>
                    </button>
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
      background: linear-gradient(135deg, rgba(74,144,226,0.98) 0%, rgba(80,195,199,0.95) 50%, rgba(127,209,174,0.92) 100%);
      padding: 4rem 0;
      position: relative;
      overflow: hidden;
      min-height: 300px;
      display: flex;
      align-items: center;
    }

    .dashboard-header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: url('/assets/university-bg.jpg') center/cover;
      opacity: 0.15;
      z-index: 0;
    }

    .dashboard-header::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(45deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(255,255,255,0.05) 100%);
      z-index: 1;
    }

    .header-content {
      width: 100%;
      padding: 0 2rem;
      position: relative;
      z-index: 2;
      text-align: center;
    }

    .welcome-section {
      text-align: center;
      max-width: 900px;
      margin: 0 auto;
    }

    .dashboard-title {
      font-size: 3.5rem;
      font-weight: 900;
      line-height: 1.1;
      margin-bottom: 1rem;
      color: #fff;
      text-shadow: 0 2px 10px rgba(0,0,0,0.2);
    }

    .welcome-text {
      display: block;
      font-size: 1.8rem;
      font-weight: 300;
      opacity: 0.95;
      letter-spacing: 0.5px;
    }

    .brand-text {
      display: block;
      font-size: 3.5rem;
      font-weight: 900;
      background: linear-gradient(45deg, #fff, #ffb6c1, #fff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      background-size: 200% 100%;
      animation: shimmer 3s ease-in-out infinite;
    }

    @keyframes shimmer {
      0%, 100% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
    }

    .dashboard-subtitle {
      font-size: 1.3rem;
      line-height: 1.6;
      color: rgba(255,255,255,0.9);
      margin: 0;
      font-weight: 400;
      letter-spacing: 0.3px;
    }

    /* Clubs Section */
    .clubs-section {
      padding: 3rem 0;
      background: white;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .section-header {
      text-align: center;
      margin-bottom: 4rem;
      max-width: 800px;
      padding: 0 2rem;
    }

    .section-title {
      font-size: 3rem;
      font-weight: 900;
      color: var(--text);
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1.5rem;
    }

    .section-title i {
      color: var(--primary);
      font-size: 2.5rem;
    }

    .section-subtitle {
      font-size: 1.4rem;
      color: var(--muted);
      line-height: 1.6;
      font-weight: 400;
    }

    .loading-container, .error-container {
      text-align: center;
      padding: 3rem 2rem;
    }

    .loading-spinner {
      font-size: 3rem;
      color: var(--primary);
      margin-bottom: 1.5rem;
    }

    .error-container {
      color: #dc3545;
    }

    .clubs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 2.5rem;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 3rem;
      width: 100%;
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
      height: 180px;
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
      padding: 2rem;
    }

    .club-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
    }

    .club-name {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text);
      margin: 0;
      line-height: 1.2;
    }

    .club-status {
      padding: 0.4rem 1rem;
      border-radius: 25px;
      font-size: 0.85rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .club-description {
      color: var(--muted);
      line-height: 1.6;
      margin-bottom: 2rem;
      font-size: 1rem;
      font-weight: 400;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .club-actions {
      display: flex;
      gap: 1rem;
      margin-top: auto;
    }

    .btn-discover, .btn-join {
      flex: 1;
      padding: 1rem 1.5rem;
      border-radius: 30px;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      border: none;
      text-decoration: none;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .btn-discover {
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
      box-shadow: 0 4px 15px rgba(74,144,226,0.3);
    }

    .btn-discover:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(74,144,226,0.4);
    }

    .btn-join {
      background: rgba(255,255,255,0.9);
      color: var(--primary);
      border: 2px solid var(--primary);
      backdrop-filter: blur(10px);
    }

    .btn-join:hover {
      background: var(--primary);
      color: white;
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(74,144,226,0.3);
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
      .dashboard-header {
        padding: 3rem 0;
        min-height: 250px;
      }

      .dashboard-title {
        font-size: 2.5rem;
      }

      .welcome-text {
        font-size: 1.4rem;
      }

      .brand-text {
        font-size: 2.5rem;
      }

      .dashboard-subtitle {
        font-size: 1.1rem;
      }

      .clubs-section {
        padding: 2rem 0;
      }

      .section-header {
        margin-bottom: 3rem;
        padding: 0 1rem;
      }

      .section-title {
        font-size: 2.2rem;
        gap: 1rem;
      }

      .section-title i {
        font-size: 2rem;
      }

      .section-subtitle {
        font-size: 1.1rem;
      }

      .clubs-grid {
        grid-template-columns: 1fr;
        gap: 2rem;
        padding: 0 2rem;
      }

      .club-content {
        padding: 1.5rem;
      }

      .club-name {
        font-size: 1.3rem;
      }

      .club-actions {
        flex-direction: column;
      }

      .btn-discover, .btn-join {
        padding: 0.9rem;
      }
    }

    @media (max-width: 480px) {
      .dashboard-header {
        padding: 2rem 0;
        min-height: 200px;
      }

      .header-content {
        padding: 0 1rem;
      }

      .dashboard-title {
        font-size: 2rem;
      }

      .welcome-text {
        font-size: 1.2rem;
      }

      .brand-text {
        font-size: 2rem;
      }

      .dashboard-subtitle {
        font-size: 1rem;
      }

      .clubs-section {
        padding: 1.5rem 0;
      }

      .section-header {
        margin-bottom: 2rem;
        padding: 0 1rem;
      }

      .section-title {
        font-size: 1.8rem;
      }

      .section-subtitle {
        font-size: 1rem;
      }

      .clubs-grid {
        gap: 1.5rem;
        padding: 0 1rem;
      }

      .club-content {
        padding: 1.2rem;
      }

      .club-name {
        font-size: 1.2rem;
      }

      .club-description {
        font-size: 0.95rem;
      }

      .btn-discover, .btn-join {
        padding: 0.8rem;
        font-size: 0.9rem;
      }
    }
  `]
})
export class StudentDashboardComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly clubService = inject(ClubService);
  readonly auth = inject(AuthService);

  clubs: ClubResponse[] = [];
  loading = true;
  error = '';
  totalMembers = 0;
  totalEvents = 0;

  ngOnInit(): void {
    this.loadClubs();
  }

  loadClubs(): void {
    this.loading = true;
    this.error = '';

    this.clubService.getAll('ACTIVE').subscribe({
      next: (clubs) => {
        // Filter to show only the 4 specified clubs: WEBEST, ENACTUS, ELITE, FEYSA
        this.clubs = (clubs || []).filter(club => 
          ['WEBEST', 'ENACTUS', 'ELITE', 'FEYSA'].includes(club.name?.toUpperCase())
        );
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
        alert('Vous avez rejoint ' + club.name + ' avec succès !');
        this.loadClubs(); // Refresh the clubs list
      },
      error: (e) => {
        console.error('Error joining club:', e);
        alert(e.error?.message || 'Erreur lors de la demande d\'adhésion');
      }
    });
  }

  getClubImage(clubName: string): string {
    switch(clubName?.toLowerCase()) {
      case 'webest':
        return '/assets/webest.jpeg';
      case 'enactus':
        return '/assets/enactus_logo.png';
      case 'feysa':
        return '/assets/feysa.jpeg';
      case 'elite':
        return '/assets/elite.jpeg';
      default:
        return '/assets/club-logo.png';
    }
  }
}
