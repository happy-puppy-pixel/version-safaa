import { Component, inject, OnInit, AfterViewInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ClubService, ClubResponse } from '../core/services/club.service';
import { EventService, EventResponse } from '../core/services/event.service';
import { PublicationService, Publication } from '../core/services/publication.service';
import { ActivityFeedService, ActivityItem } from '../core/services/activity-feed.service';

interface RecentActivity {
  club: ClubResponse;
  activity: {
    title: string;
    date: string;
    description: string;
    participants: number;
    reviews: Array<{ author: string; rating: number; comment: string; }>;
  };
}

const PS_PROFILES = [
  { id: 1, name: 'Adnane Rahaoui', role: 'Enactus', color: '#4A90E2', img: '/assets/Adnane Rahaoui enactus .png' },
  { id: 2, name: 'Aya Hamdaoui',   role: 'Faysa',   color: '#50C3C7', img: '/assets/Aya Hamdaoui Faysa.png'      },
  { id: 3, name: 'Haytam Maalmin', role: 'Elite',   color: '#7FD1AE', img: '/assets/Haytam Maalmin Elite.jpeg'   },
  { id: 4, name: 'Hiba',           role: 'Webest',  color: '#A78BFA', img: '/assets/hiba Webest.jpeg'           },
  { id: 5, name: 'Driss Heyouni',  role: 'Alianza', color: '#38BDF8', img: '/assets/driss Alianza.jpeg'         },
];

const CAT_META: Record<string, { color: string; gradient: string; bg: string; icon: string; label: string }> = {
  voyage:    { color: '#2D6A4F', gradient: 'linear-gradient(135deg,#2D6A4F,#52B788)', bg: '#E8F5EE', icon: '✈️', label: 'Voyage'    },
  culture:   { color: '#5C4B8A', gradient: 'linear-gradient(135deg,#5C4B8A,#9B89D4)', bg: '#EDEAF6', icon: '🎭', label: 'Culture'   },
  evenement: { color: '#B87010', gradient: 'linear-gradient(135deg,#E9A23B,#F4C97A)', bg: '#FEF4E2', icon: '🎉', label: 'Événement' },
  activite:  { color: '#1A7FAD', gradient: 'linear-gradient(135deg,#1A7FAD,#56B4D3)', bg: '#E2F3FA', icon: '⚡', label: 'Activité'  },
  club:      { color: '#C84B31', gradient: 'linear-gradient(135deg,#C84B31,#E87D5F)', bg: '#FBEAE6', icon: '🏛️', label: 'Club'      },
};
function getCatMeta(cat: string | undefined) {
  return CAT_META[(cat || '').toLowerCase()] ?? CAT_META['club'];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home-page">

      <!-- SECTION 1 — HERO / NAVBAR -->
      <section class="hero-section" id="home">
        <nav class="navbar sticky-nav">
          <div class="nav-logo">
            <img src="/assets/club-logo.png" alt="eStudent Logo" class="nav-logo-img" />
            <span>ESTudeNtClubs</span>
          </div>
          <ul class="nav-links">
            <li><a href="#home">Accueil</a></li>
            <li><a href="#about">À propos</a></li>
            <li><a href="#profiles">Clubs</a></li>
            <li><a href="#activities">Activités</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
          <a routerLink="/auth/login" class="nav-login-btn">
            <i class="fas fa-sign-in-alt"></i>
            <span>Connexion</span>
          </a>
        </nav>

        <div class="hero-body">
          <div class="hero-left">
            <p class="hero-greeting">Bienvenue à</p>
            <h1 class="hero-name">ESTudeNtClubs<br /><span class="accent">Clubs</span></h1>
            <p class="hero-role">Plateforme Universitaire — ESTN</p>
            <p class="hero-tagline">
              Découvrez une communauté dynamique où passion<br />
              et apprentissage se rencontrent.
            </p>
            <div class="hero-cta">
              <a routerLink="/clubs" class="btn-primary">
                <span>Explorer les clubs</span>
                <i class="fas fa-arrow-right"></i>
              </a>
              <a routerLink="/auth/register" class="btn-outline">
                <span>Rejoindre nous</span>
                <i class="fas fa-user-plus"></i>
              </a>
            </div>
            <div class="hero-socials">
              <a href="https://www.facebook.com/estnado/" class="social-icon"><i class="fab fa-facebook-f"></i></a>
              <a href="#" class="social-icon"><i class="fab fa-instagram"></i></a>
              <a href="https://www.linkedin.com/company/ecole-sup%C3%A9rieure-de-technologie-de-nador/?originalSubdomain=ma" class="social-icon"><i class="fab fa-linkedin-in"></i></a>
              <a href="#" class="social-icon"><i class="fab fa-twitter"></i></a>
            </div>
          </div>

          <div class="hero-right">
            <div class="robot-scene">
              <div class="robot-bubble">
                <span class="robot-bubble-text">Bienvenue chez nous! 👋</span>
                <div class="robot-bubble-tail"></div>
              </div>
              <div class="hero-robot-container">
                <canvas #robotCanvas class="robot-canvas"></canvas>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 2 — ABOUT -->
      <section class="about-section" id="about">
        <div class="container">
          <div class="about-grid">
            <div class="about-image-col">
              <div class="about-img-wrapper">
                <img src="/assets/LOGIS.png" alt="À propos" class="about-img" />
                <div class="about-img-accent"></div>
              </div>
            </div>
            <div class="about-text-col">
              <p class="section-label">À Propos</p>
              <h2 class="section-title">Notre École (ESTN)</h2>
              <p class="about-desc">
                L'École Supérieure de Technologie de Nador (ESTN) est un établissement d'enseignement supérieur public, rattaché à l'Université Mohammed Premier d'Oujda. Elle forme des techniciens et des professionnels compétents dans des domaines variés tels que l'informatique, les réseaux, le génie industriel et la gestion.
              </p>
              <p class="about-desc">
                Implantée au coeur de la région de l'Oriental, l'ESTN joue un rôle clé dans le développement économique et technologique local, en alliant rigueur académique et pratique professionnelle.
              </p>
              <div class="about-stats">
                <div class="astat"><span class="astat-num">100 <span class="accent">+</span></span><span class="astat-lbl">Membres</span></div>
                <div class="astat"><span class="astat-num">6<span class="accent">+</span></span><span class="astat-lbl">Clubs Actifs</span></div>
                <div class="astat"><span class="astat-num">50<span class="accent">+</span></span><span class="astat-lbl">Événements</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 3 — NOS CLUBS -->
      <section class="clubs-showcase-section" id="domaines">
        <div class="container">
          <p class="section-label centered">Nos Domaines</p>
          <h2 class="section-title centered">Nos <span class="accent">Clubs</span> & Activités</h2>

          @if (clubsLoading) {
            <div class="loading-state">
              <i class="fas fa-spinner fa-spin"></i>
              <p>Chargement des clubs...</p>
            </div>
          }

          @if (!clubsLoading && allClubs.length > 0) {
            <div class="clubs-showcase-grid">
              @for (club of allClubs; track club.id) {
                <div class="club-showcase-card">
                  <div class="club-side-bar" [style.background]="getCatGradient(club.category)"></div>
                  <div class="club-card-top">
                    <div class="club-card-icon" [style.background]="getCatBg(club.category)">
                      {{ getCatIcon(club.category) }}
                    </div>
                    <div class="club-card-meta">
                      <h3 class="club-card-name">{{ club.name }}</h3>
                      <span class="club-cat-badge"
                        [style.background]="getCatBg(club.category)"
                        [style.color]="getCatColor(club.category)">
                        {{ getCatLabel(club.category) }}
                      </span>
                    </div>
                  </div>
                  <div class="club-progress-label">
                    <span>Participation membres</span>
                    <span>{{ club.memberCount || 0 }} membres</span>
                  </div>
                  <div class="club-progress-track">
                    <div class="club-progress-fill"
                      [style.width]="getProgressWidth(club.memberCount)"
                      [style.background]="getCatGradient(club.category)">
                    </div>
                  </div>
                  <a [routerLink]="['/clubs', club.id]" class="club-card-link">
                    Voir le club <i class="fas fa-arrow-right"></i>
                  </a>
                </div>
              }
            </div>
          }

          @if (!clubsLoading && allClubs.length === 0) {
            <div class="empty-state">
              <i class="fas fa-layer-group"></i>
              <p>Aucun club disponible pour le moment.</p>
            </div>
          }
        </div>
      </section>

      <!-- SECTION 3.5 — MEMBRES -->
      <section class="ps-section" id="profiles">
        <div class="container">
          <p class="section-label centered">Notre Équipe</p>
          <h2 class="section-title centered">Quelques membres principaux des clubs</h2>
          <p class="ps-subtitle">Vous pouvez les contacter pour plus d'informations</p>
          <div class="ps-wrapper">
            <div class="ps-avatar-row" #psRow></div>
            <div class="ps-card" #psCard>
              <div class="ps-card-left"><div class="ps-card-avatar" #psCardAvatar></div></div>
              <div class="ps-card-body">
                <p class="ps-card-name" #psName></p>
                <p class="ps-card-role" #psRole></p>
              </div>
              <button class="ps-card-btn" #psContinueBtn><i class="fas fa-envelope"></i> Contacter</button>
            </div>
            <div class="ps-dots" #psDots></div>
          </div>
        </div>
      </section>

      <!-- SECTION 4 — POURQUOI DES CLUBS -->
      <section class="services-section" id="services">
        <div class="container">
          <p class="section-label centered">Ce Qu'on Offre</p>
          <h2 class="section-title centered">Pourquoi des clubs universitaires ?</h2>
          <div class="services-content">
            <div class="reason-item"><h3>1. Pourquoi rejoindre un club universitaire ?</h3><p>Les clubs universitaires sont bien plus qu'un simple loisir. Ils constituent un espace unique où l'étudiant sort de sa zone de confort, développe des compétences concrètes et construit une version plus complète de lui-même.</p></div>
            <div class="reason-item"><h3>2. En quoi les clubs renforcent-ils notre université ?</h3><p>Chaque club actif est un reflet de la vitalité de notre établissement. Une université qui soutient ses clubs envoie un message fort : elle croit en ses étudiants au-delà des amphithéâtres.</p></div>
            <div class="reason-item"><h3>3. Quelles compétences concrets peut-on y développer ?</h3><p>Au sein d'un club, on apprend à gérer un projet, à travailler en équipe, à communiquer efficacement et à prendre des décisions sous pression.</p></div>
            <div class="reason-item"><h3>4. Comment notre université soutient-elle les clubs ?</h3><p>L'ESTN s'engage activement aux côtés de ses clubs en leur offrant des ressources, des espaces de travail et un encadrement pédagogique.</p></div>
            <div class="reason-item"><h3>5. Quel est l'impact des clubs sur la vie étudiante ?</h3><p>Un campus animé par ses clubs est un campus où il fait bon étudier. Les clubs créent du lien social et donnent à chaque étudiant un sentiment d'appartenance.</p></div>
          </div>
        </div>
      </section>

      <!-- SECTION 5 — ACTIVITÉS RÉCENTES -->
      <section class="projects-section" id="activities">
        <div class="container">
          <p class="section-label centered">Dernières Activités</p>
          <h2 class="section-title centered">Activités Récentes des Clubs</h2>

          @if (recentPublications.length > 0) {
            <div class="media-publications">
              <h3 class="subsection-title">
                <i class="fas fa-bullhorn"></i>
                Annonces officielles
              </h3>
              <div class="publications-grid">
                @for (publication of recentPublications; track publication.id) {
                  <div class="publication-card">
                    <div class="publication-header">
                      <div class="publication-author">
                        <div class="author-avatar"><i class="fas fa-user-shield"></i></div>
                        <div class="author-info">
                          <span class="author-name">{{ publication.authorName || 'Responsable Média' }}</span>
                          <span class="author-role">{{ publication.authorRole || 'ESTudeNtClubs' }}</span>
                        </div>
                      </div>
                      <div class="publication-meta">
                        <span class="platform-badge {{ publication.platform }}">
                          <i [class]="'fab fa-' + publication.platform"></i>
                        </span>
                        <span class="publication-time">{{ formatPublicationTime(publication.publishedTime) }}</span>
                      </div>
                    </div>
                    <div class="publication-content">
                      <h4>{{ publication.title }}</h4>
                      <p>{{ publication.content }}</p>
                    </div>
                    @if (publication.media && publication.media.length > 0) {
                      <div class="publication-media">
                        <div class="media-count">
                          <i class="fas fa-images"></i>
                          <span>{{ publication.mediaCount }} média(s)</span>
                        </div>
                      </div>
                    }
                    <div class="publication-stats">
                      <span class="stat-item"><i class="fas fa-heart"></i><span>{{ publication.likes }}</span></span>
                      <span class="stat-item"><i class="fas fa-share"></i><span>{{ publication.shares }}</span></span>
                      <span class="stat-item"><i class="fas fa-comment"></i><span>{{ publication.comments }}</span></span>
                    </div>
                  </div>
                }
              </div>
            </div>
          }

          @if (loading) { <div class="loading-state"><i class="fas fa-spinner fa-spin"></i><p>Chargement des activités récentes...</p></div> }
          @if (!loading && !error && recentActivities.length > 0) {
            <div class="projects-grid">
              @for (item of recentActivities; track item.club.id) {
                <div class="project-card">
                  <div class="project-img-wrap">
                    <div class="project-img-placeholder"><i class="fas fa-calendar-check"></i></div>
                    <div class="project-overlay"><a [routerLink]="['/clubs', item.club.id]" class="overlay-btn"><i class="fas fa-eye"></i></a></div>
                  </div>
                  <div class="project-info">
                    <div class="project-tags">
                      <span class="tag">{{ item.club.name }}</span>
                      <span class="tag tag-status" [class.active]="item.club.isActive">{{ item.club.isActive ? 'Actif' : 'Inactif' }}</span>
                    </div>
                    <h3 class="project-title">{{ item.activity.title }}</h3>
                    <p class="project-date"><i class="fas fa-clock"></i> {{ item.activity.date }}</p>
                    <p class="project-desc">{{ item.activity.description }}</p>
                    <div class="project-meta">
                      <span><i class="fas fa-users"></i> {{ item.activity.participants }} participants</span>
                      <div class="mini-stars">
                        @if (item.activity.reviews.length > 0) {
                          @for (star of [1,2,3,4,5]; track star) {
                            <i class="fas fa-star" [class.filled]="star <= item.activity.reviews[0].rating"></i>
                          }
                        }
                      </div>
                    </div>
                    <a [routerLink]="['/clubs', item.club.id]" class="project-cta">Voir le club <i class="fas fa-arrow-right"></i></a>
                  </div>
                </div>
              }
            </div>
          }
          @if (error) { <div class="error-state"><i class="fas fa-exclamation-circle"></i><p>{{ error }}</p></div> }
          @if (!loading && !error && recentActivities.length === 0) { <div class="empty-state"><i class="fas fa-calendar-times"></i><p>Aucune activité récente à afficher pour le moment.</p></div> }
        </div>
      </section>

      <!-- SECTION 6 — CONTACT -->
      <section class="contact-section" id="contact">
        <div class="container">
          <p class="section-label centered">Contactez-Nous</p>
          <h2 class="section-title centered">Prenons Contact</h2>
          <div class="contact-grid">
            <div class="contact-info">
              <div class="contact-item"><i class="fas fa-map-marker-alt"></i><span>ESTN, Nador, Maroc</span></div>
              <div class="contact-item"><i class="fas fa-envelope"></i><span>SAFAA.MOUFLIH.ESTN24&#64;ump.ac.ma</span></div>
              <div class="contact-item"><i class="fas fa-phone"></i><span>+212 5XX-XXXXXX</span></div>
            </div>
            <form class="contact-form" (submit)="sendEmail($event)">
              <div class="form-row">
                <input #nameInput type="text" placeholder="Votre Nom" class="form-input" required />
                <input #emailInput type="email" placeholder="Votre Email" class="form-input" required />
              </div>
              <input #subjectInput type="text" placeholder="Sujet" class="form-input full" required />
              <textarea #messageInput placeholder="Votre Message" class="form-input full form-textarea" rows="5" required></textarea>
              <button type="submit" class="send-btn"><i class="fas fa-paper-plane"></i><span>Envoyer le Message</span></button>
            </form>
          </div>
        </div>
        <div class="footer-bar">
          <p>© 2024 eStudent Clubs — ESTN. Tous droits réservés.</p>
          <div class="footer-socials">
            <a href="#"><i class="fab fa-facebook-f"></i></a>
            <a href="#"><i class="fab fa-instagram"></i></a>
            <a href="#"><i class="fab fa-linkedin-in"></i></a>
          </div>
        </div>
      </section>

      <!-- Scroll to Top Button -->
      <button
        class="scroll-to-top"
        [class.visible]="showScrollButton"
        (click)="scrollToTop()"
        aria-label="Scroll to top">
        <i class="fas fa-arrow-up"></i>
      </button>

    </div>
  `,
  styles: [`
    :host {
      display: block; position: fixed; top: 0; left: 0;
      width: 100vw; height: 100vh; overflow-y: auto; overflow-x: hidden; z-index: 9999;
      --primary: #4A90E2; --secondary: #50C3C7; --bg: #f8f9fa;
      --text: #333333; --muted: #666666; --border: rgba(74,144,226,0.2); --radius: 15px;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    .home-page { font-family: 'Segoe UI', sans-serif; background: var(--bg); color: var(--text); width: 100%; min-height: 100%; }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 2rem; }
    .accent { color: var(--primary); }
    .section-label { font-size: 0.85rem; font-weight: 700; letter-spacing: 4px; text-transform: uppercase; color: var(--primary); margin-bottom: 0.5rem; }
    .section-label.centered { text-align: center; }
    .section-title { font-size: 2.4rem; font-weight: 800; color: var(--text); margin-bottom: 1rem; line-height: 1.15; }
    .section-title.centered { text-align: center; }

    /* ══ HERO ══ */
    .hero-section { width: 100%; min-height: 100vh; background: url('/assets/university-bg.jpg') center center / cover no-repeat; display: flex; flex-direction: column; position: relative; overflow: hidden; }
    .hero-section::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(74,144,226,0.82) 0%, rgba(80,195,199,0.78) 50%, rgba(127,209,174,0.72) 100%); z-index: 0; pointer-events: none; }
    .hero-section::after { content: ''; position: absolute; width: 350px; height: 350px; border-radius: 50%; background: rgba(255,255,255,0.05); bottom: 50px; left: -80px; animation: floatBg 10s ease-in-out infinite reverse; pointer-events: none; z-index: 1; }
    @keyframes floatBg { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-30px); } }
    .navbar { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem 4rem; border-bottom: 1px solid rgba(255,255,255,0.15); position: relative; z-index: 10; width: 100%; }
    .navbar.sticky-nav { position: fixed; top: 0; left: 0; right: 0; background: rgba(74,144,226,0.95); backdrop-filter: blur(10px); z-index: 1000; transition: all 0.3s ease; }
    .navbar.sticky-nav:hover { background: rgba(74,144,226,0.98); }
    .nav-logo { display: flex; align-items: center; gap: 0.75rem; font-size: 1.3rem; font-weight: 800; color: #fff; }
    .nav-logo-img { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(255,255,255,0.4); }
    .nav-links { list-style: none; display: flex; gap: 2.5rem; }
    .nav-links a { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 0.95rem; font-weight: 500; transition: color 0.3s; }
    .nav-links a:hover { color: #fff; }
    .nav-login-btn { display: inline-flex; align-items: center; gap: 0.5rem; background: rgba(255,255,255,0.15); color: #fff; text-decoration: none; padding: 0.55rem 1.4rem; border-radius: 50px; font-size: 0.9rem; font-weight: 700; border: 2px solid rgba(255,255,255,0.45); backdrop-filter: blur(10px); transition: all 0.3s; white-space: nowrap; }
    .nav-login-btn:hover { background: rgba(255,255,255,0.28); transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,0.15); }
    .hero-body { flex: 1; display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 4rem; padding: 4rem; width: 100%; max-width: 1400px; margin: 0 auto; position: relative; z-index: 10; }
    .hero-greeting { font-size: 0.95rem; color: rgba(255,255,255,0.85); letter-spacing: 4px; text-transform: uppercase; margin-bottom: 1rem; }
    .hero-name { font-size: 4.5rem; font-weight: 900; color: #fff; line-height: 1.05; margin-bottom: 0.75rem; }
    .hero-role { font-size: 1.05rem; color: rgba(255,255,255,0.9); font-weight: 600; margin-bottom: 1.5rem; padding-left: 3.5rem; position: relative; }
    .hero-role::before { content: ''; position: absolute; left: 0; top: 50%; width: 2.5rem; height: 2px; background: rgba(255,255,255,0.7); }
    .hero-tagline { color: rgba(255,255,255,0.75); line-height: 1.8; margin-bottom: 2.5rem; font-size: 1rem; }
    .hero-cta { display: flex; gap: 1.25rem; margin-bottom: 2.5rem; flex-wrap: wrap; }
    .btn-primary { background: rgba(255,255,255,0.2); color: #fff; padding: 0.85rem 2rem; border-radius: 50px; font-weight: 700; text-decoration: none; font-size: 0.95rem; transition: all 0.3s; border: 2px solid rgba(255,255,255,0.35); backdrop-filter: blur(10px); cursor: pointer; display: inline-flex; align-items: center; gap: 0.6rem; }
    .btn-primary:hover { background: rgba(255,255,255,0.3); transform: translateY(-3px); box-shadow: 0 12px 28px rgba(0,0,0,0.15); }
    .btn-outline { border: 2px solid rgba(255,255,255,0.5); color: #fff; padding: 0.85rem 2rem; border-radius: 50px; font-weight: 700; text-decoration: none; font-size: 0.95rem; transition: all 0.3s; display: inline-flex; align-items: center; gap: 0.6rem; }
    .btn-outline:hover { background: rgba(255,255,255,0.12); transform: translateY(-3px); }
    .hero-socials { display: flex; gap: 1rem; }
    .social-icon { width: 42px; height: 42px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.3); display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.75); text-decoration: none; font-size: 0.9rem; transition: all 0.3s; }
    .social-icon:hover { border-color: #fff; color: #fff; transform: translateY(-3px); background: rgba(255,255,255,0.1); }
    .hero-right { display: flex; justify-content: center; align-items: center; }
    .robot-scene { display: flex; flex-direction: column; align-items: center; }
    .robot-bubble { position: relative; background: rgba(255,255,255,0.95); padding: 0.75rem 1.6rem; border-radius: 50px; box-shadow: 0 8px 28px rgba(0,0,0,0.15); margin-bottom: 12px; animation: bubblePop 0.7s cubic-bezier(0.34,1.56,0.64,1) both, bubbleFloat 3s ease-in-out 0.7s infinite; white-space: nowrap; }
    .robot-bubble-text { font-size: 1.2rem; font-weight: 800; background: linear-gradient(135deg, #4A90E2, #50C3C7); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
    .robot-bubble-tail { position: absolute; bottom: -11px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 11px solid transparent; border-right: 11px solid transparent; border-top: 13px solid rgba(255,255,255,0.95); }
    @keyframes bubblePop { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
    @keyframes bubbleFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-7px); } }
    .hero-robot-container { width: 560px; height: 560px; position: relative; background: transparent; animation: floatRobot 6s ease-in-out infinite; }
    @keyframes floatRobot { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }
    .robot-canvas { width: 100% !important; height: 100% !important; }

    /* ══ ABOUT ══ */
    .about-section { padding: 7rem 0; background: #fff; width: 100%; }
    .about-grid { display: grid; grid-template-columns: 1fr 1.3fr; gap: 5rem; align-items: center; }
    .about-img-wrapper { position: relative; }
    .about-img { width: 100%; border-radius: var(--radius); box-shadow: 0 20px 50px rgba(74,144,226,0.15); }
    .about-img-accent { position: absolute; bottom: -20px; right: -20px; width: 60%; height: 60%; border: 3px solid var(--primary); border-radius: var(--radius); z-index: -1; opacity: 0.35; }
    .about-desc { color: var(--muted); line-height: 1.9; margin-bottom: 1.5rem; }
    .about-stats { display: flex; gap: 3rem; margin-top: 2.5rem; padding-top: 2rem; border-top: 2px solid var(--border); }
    .astat-num { display: block; font-size: 2rem; font-weight: 800; color: var(--text); }
    .astat-lbl { font-size: 0.8rem; color: var(--muted); text-transform: uppercase; letter-spacing: 2px; }

    /* ══ CLUBS SHOWCASE ══ */
    .clubs-showcase-section { padding: 7rem 0; background: #F7F3EE; width: 100%; }
    .clubs-showcase-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; margin-top: 3rem; }
    .club-showcase-card { background: #ffffff; border-radius: 16px; padding: 24px 28px; border: 1.5px solid #E8E0D6; position: relative; overflow: hidden; transition: transform 0.25s ease, box-shadow 0.25s ease; animation: fadeSlideIn 0.4s ease forwards; }
    @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
    .club-showcase-card:hover { transform: translateY(-5px); box-shadow: 0 18px 45px rgba(0,0,0,0.10); }
    .club-side-bar { position: absolute; top: 0; left: 0; width: 5px; height: 100%; border-radius: 16px 0 0 16px; }
    .club-card-top { display: flex; align-items: center; gap: 14px; margin-bottom: 18px; }
    .club-card-icon { width: 48px; height: 48px; border-radius: 13px; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
    .club-card-name { font-size: 15px; font-weight: 700; color: #1E1B18; margin-bottom: 4px; }
    .club-cat-badge { font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 20px; display: inline-block; }
    .club-progress-label { display: flex; justify-content: space-between; font-size: 11.5px; color: #7A6F66; margin-bottom: 7px; }
    .club-progress-track { background: #E5DDD5; border-radius: 99px; height: 7px; overflow: hidden; margin-bottom: 18px; }
    .club-progress-fill { height: 100%; border-radius: 99px; transition: width 1.2s cubic-bezier(0.22, 1, 0.36, 1); min-width: 8%; }
    .club-card-link { display: inline-flex; align-items: center; gap: 6px; font-size: 0.88rem; font-weight: 700; color: var(--primary); text-decoration: none; transition: gap 0.3s; }
    .club-card-link:hover { gap: 12px; }

    /* ══ PROFILE SELECTOR ══ */
    .ps-section { padding: 6rem 0 5rem; background: var(--bg); width: 100%; }
    .ps-subtitle { text-align: center; color: var(--muted); font-size: 0.95rem; margin-top: -0.5rem; margin-bottom: 3rem; }
    .ps-wrapper { display: flex; flex-direction: column; align-items: center; gap: 2rem; background: linear-gradient(135deg, rgba(74,144,226,0.06) 0%, rgba(80,195,199,0.06) 50%, rgba(127,209,174,0.06) 100%); border: 1px solid rgba(74,144,226,0.12); border-radius: 24px; padding: 2.5rem 2rem 2rem; max-width: 680px; margin: 0 auto; box-shadow: 0 4px 24px rgba(74,144,226,0.07); position: relative; overflow: hidden; }
    .ps-wrapper::before { content: ''; position: absolute; top: -60px; right: -60px; width: 200px; height: 200px; border-radius: 50%; background: radial-gradient(circle, rgba(74,144,226,0.08), transparent 70%); pointer-events: none; }
    .ps-wrapper::after { content: ''; position: absolute; bottom: -50px; left: -50px; width: 180px; height: 180px; border-radius: 50%; background: radial-gradient(circle, rgba(127,209,174,0.1), transparent 70%); pointer-events: none; }
    .ps-avatar-row { display: flex; align-items: flex-end; justify-content: center; gap: 16px; padding: 1rem 0.5rem 0.5rem; position: relative; z-index: 1; }
    .ps-avatar-item { display: flex; flex-direction: column; align-items: center; cursor: pointer; transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease; }
    .ps-avatar-wrap { position: relative; display: flex; align-items: center; justify-content: center; }
    .ps-avatar-circle { border-radius: 16px; overflow: hidden; display: flex; align-items: center; justify-content: center; transition: box-shadow 0.3s ease, border-radius 0.3s ease; border: 3px solid #fff; }
    .ps-avatar-circle img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .ps-avatar-selected-ring { position: absolute; inset: -4px; border-radius: 20px; z-index: -1; }
    .ps-avatar-label { font-size: 0.7rem; font-weight: 600; letter-spacing: 0.5px; margin-top: 6px; text-transform: uppercase; transition: opacity 0.3s ease; }
    .ps-card { background: #fff; border-radius: 18px; padding: 1.1rem 1.4rem; display: flex; align-items: center; gap: 1.1rem; width: 100%; max-width: 460px; box-shadow: 0 4px 20px rgba(74,144,226,0.1); border: 1px solid rgba(74,144,226,0.1); position: relative; z-index: 1; transition: box-shadow 0.3s ease; }
    .ps-card:hover { box-shadow: 0 8px 32px rgba(74,144,226,0.16); }
    .ps-card-left { flex-shrink: 0; }
    .ps-card-avatar { width: 52px; height: 52px; border-radius: 14px; overflow: hidden; border: 2px solid rgba(74,144,226,0.15); }
    .ps-card-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .ps-card-body { flex: 1; }
    .ps-card-name { font-size: 1.05rem; font-weight: 700; color: var(--text); margin-bottom: 0.2rem; }
    .ps-card-role { font-size: 0.78rem; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; }
    .ps-card-btn { padding: 0.65rem 1.25rem; border-radius: 50px; border: none; background: linear-gradient(135deg, #4A90E2, #50C3C7); color: #fff; font-size: 0.85rem; font-weight: 600; cursor: pointer; font-family: 'Segoe UI', sans-serif; white-space: nowrap; box-shadow: 0 4px 16px rgba(74,144,226,0.3); transition: transform 0.25s ease, box-shadow 0.25s ease; display: flex; align-items: center; gap: 0.4rem; }
    .ps-card-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(74,144,226,0.4); }
    .ps-dots { display: flex; gap: 6px; align-items: center; z-index: 1; }
    .ps-dot { height: 6px; border-radius: 3px; cursor: pointer; transition: width 0.3s ease, background-color 0.3s ease, opacity 0.3s ease; }

    /* ══ SERVICES ══ */
    .services-section { padding: 7rem 0; background: #fff; width: 100%; }
    .services-content { display: flex; flex-direction: column; gap: 2.5rem; }
    .reason-item { background: var(--bg); border: 2px solid transparent; border-radius: var(--radius); padding: 2.5rem 2rem; transition: transform 0.3s, border-color 0.3s, box-shadow 0.3s; }
    .reason-item:hover { border-color: var(--primary); transform: translateY(-4px); box-shadow: 0 15px 35px rgba(74,144,226,0.12); }
    .reason-item h3 { font-size: 1.3rem; font-weight: 700; color: var(--primary); margin-bottom: 1rem; line-height: 1.4; }
    .reason-item p { color: var(--muted); font-size: 1rem; line-height: 1.8; margin: 0; }

    /* ══ ACTIVITÉS ══ */
    .projects-section { padding: 7rem 0; background: var(--bg); width: 100%; }
    .media-publications { margin-bottom: 4rem; }
    .subsection-title { font-size: 1.5rem; font-weight: 700; color: var(--text); margin-bottom: 2rem; text-align: center; display: flex; align-items: center; justify-content: center; gap: 0.75rem; }
    .subsection-title i { color: var(--primary); }
    .publications-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2rem; margin-bottom: 3rem; }
    .publication-card { background: #fff; border-radius: var(--radius); padding: 2rem; box-shadow: 0 8px 24px rgba(0,0,0,0.07); border: 1px solid rgba(0,0,0,0.04); transition: transform 0.3s, box-shadow 0.3s; }
    .publication-card:hover { transform: translateY(-4px); box-shadow: 0 20px 50px rgba(74,144,226,0.15); }
    .publication-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem; }
    .publication-author { display: flex; align-items: center; gap: 1rem; }
    .author-avatar { width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, var(--primary), var(--secondary)); display: flex; align-items: center; justify-content: center; color: white; font-size: 1.2rem; }
    .author-info { display: flex; flex-direction: column; }
    .author-name { font-weight: 700; color: var(--text); font-size: 1rem; }
    .author-role { color: var(--muted); font-size: 0.85rem; }
    .publication-meta { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
    .platform-badge { padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: white; display: flex; align-items: center; gap: 0.4rem; }
    .platform-badge.facebook { background: #1877f2; }
    .platform-badge.instagram { background: linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888); }
    .platform-badge.twitter { background: #1da1f2; }
    .platform-badge.linkedin { background: #0077b5; }
    .publication-time { color: var(--muted); font-size: 0.8rem; font-weight: 500; }
    .publication-content h4 { font-size: 1.2rem; font-weight: 700; color: var(--text); margin-bottom: 0.75rem; line-height: 1.3; }
    .publication-content p { color: var(--muted); line-height: 1.6; margin-bottom: 1rem; }
    .publication-media { margin-bottom: 1rem; }
    .media-count { display: inline-flex; align-items: center; gap: 0.5rem; background: var(--bg); padding: 0.4rem 0.8rem; border-radius: 15px; font-size: 0.8rem; color: var(--muted); }
    .media-count i { color: var(--primary); }
    .publication-stats { display: flex; gap: 1.5rem; padding-top: 1rem; border-top: 1px solid rgba(0,0,0,0.06); }
    .stat-item { display: flex; align-items: center; gap: 0.4rem; font-size: 0.85rem; color: var(--muted); }
    .stat-item i { color: var(--primary); }
    .projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 2rem; }
    .project-card { background: #fff; border-radius: var(--radius); overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.07); transition: transform 0.3s, box-shadow 0.3s; border: 1px solid rgba(0,0,0,0.04); }
    .project-card:hover { transform: translateY(-6px); box-shadow: 0 20px 50px rgba(74,144,226,0.15); }
    .project-img-wrap { position: relative; height: 180px; overflow: hidden; }
    .project-img-placeholder { width: 100%; height: 100%; background: linear-gradient(135deg, #4A90E2 0%, #50C3C7 50%, #7FD1AE 100%); display: flex; align-items: center; justify-content: center; font-size: 3rem; color: rgba(255,255,255,0.7); }
    .project-overlay { position: absolute; inset: 0; background: rgba(74,144,226,0.75); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s; }
    .project-card:hover .project-overlay { opacity: 1; }
    .overlay-btn { width: 50px; height: 50px; border-radius: 50%; background: #fff; color: var(--primary); display: flex; align-items: center; justify-content: center; text-decoration: none; font-size: 1.1rem; transition: transform 0.3s; }
    .overlay-btn:hover { transform: scale(1.1); }
    .project-info { padding: 1.5rem; }
    .project-tags { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.75rem; }
    .tag { font-size: 0.75rem; padding: 0.25rem 0.75rem; border-radius: 99px; background: rgba(74,144,226,0.1); color: var(--primary); font-weight: 600; border: 1px solid rgba(74,144,226,0.2); }
    .tag-status.active { background: rgba(80,195,199,0.12); color: var(--secondary); border-color: rgba(80,195,199,0.3); }
    .project-title { font-size: 1.1rem; font-weight: 700; color: var(--text); margin-bottom: 0.4rem; }
    .project-date { font-size: 0.8rem; color: var(--muted); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.4rem; }
    .project-desc { color: var(--muted); font-size: 0.9rem; line-height: 1.6; margin-bottom: 1rem; }
    .project-meta { display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: var(--muted); margin-bottom: 1.25rem; }
    .mini-stars i { color: #ddd; font-size: 0.75rem; }
    .mini-stars i.filled { color: #ffc107; }
    .project-cta { display: inline-flex; align-items: center; gap: 0.5rem; color: var(--primary); font-weight: 700; font-size: 0.9rem; text-decoration: none; transition: gap 0.3s; }
    .project-cta:hover { gap: 1rem; }

    /* ══ CONTACT ══ */
    .contact-section { background: #fff; padding: 7rem 0 0; width: 100%; }
    .contact-grid { display: grid; grid-template-columns: 1fr 2fr; gap: 4rem; align-items: start; margin-bottom: 5rem; }
    .contact-info { display: flex; flex-direction: column; gap: 1.5rem; }
    .contact-item { display: flex; align-items: center; gap: 1rem; color: var(--muted); }
    .contact-item i { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg, #4A90E2, #50C3C7); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 0.9rem; flex-shrink: 0; }
    .contact-form { display: flex; flex-direction: column; gap: 1rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-input { background: var(--bg); border: 2px solid transparent; border-radius: 10px; padding: 0.9rem 1.2rem; color: var(--text); font-family: inherit; font-size: 0.95rem; outline: none; transition: border-color 0.3s; width: 100%; }
    .form-input:focus { border-color: var(--primary); }
    .form-input::placeholder { color: #aaa; }
    .form-textarea { resize: vertical; }
    .send-btn { display: inline-flex; align-items: center; gap: 0.7rem; background: linear-gradient(135deg, #4A90E2, #50C3C7); color: #fff; border: none; padding: 1rem 2.5rem; border-radius: 50px; font-size: 1rem; font-weight: 700; font-family: inherit; cursor: pointer; transition: all 0.3s; box-shadow: 0 8px 20px rgba(74,144,226,0.35); align-self: flex-start; }
    .send-btn:hover { transform: translateY(-3px); box-shadow: 0 14px 30px rgba(74,144,226,0.45); }
    .footer-bar { background: linear-gradient(135deg, #4A90E2 0%, #50C3C7 50%, #7FD1AE 100%); padding: 1.5rem 4rem; display: flex; justify-content: space-between; align-items: center; color: rgba(255,255,255,0.9); font-size: 0.9rem; }
    .footer-socials { display: flex; gap: 1.25rem; }
    .footer-socials a { color: rgba(255,255,255,0.8); text-decoration: none; transition: color 0.3s; }
    .footer-socials a:hover { color: #fff; }

    /* ══ STATES ══ */
    .loading-state, .error-state, .empty-state { text-align: center; padding: 4rem; color: var(--muted); }
    .loading-state i, .empty-state i { font-size: 2.5rem; color: var(--primary); margin-bottom: 1rem; display: block; }
    .error-state { color: #dc3545; }
    .error-state i { font-size: 2.5rem; margin-bottom: 1rem; display: block; }

    /* ══ RESPONSIVE ══ */
    @media (max-width: 1024px) {
      .hero-name { font-size: 3.2rem; }
      .hero-robot-container { width: 440px; height: 440px; }
      .hero-body { padding: 3rem 2rem; }
    }
    @media (max-width: 768px) {
      .navbar { padding: 1.25rem 1.5rem; }
      .nav-links { display: none; }
      .hero-body { grid-template-columns: 1fr; padding: 3rem 1.5rem; text-align: center; }
      .hero-name { font-size: 2.8rem; }
      .hero-right { order: -1; }
      .hero-robot-container { width: 300px; height: 300px; margin: 0 auto; }
      .hero-role::before { display: none; }
      .hero-role { padding-left: 0; }
      .hero-cta { justify-content: center; }
      .hero-socials { justify-content: center; }
      .about-grid { grid-template-columns: 1fr; gap: 3rem; }
      .about-img-accent { display: none; }
      .clubs-showcase-grid { grid-template-columns: 1fr; }
      .contact-grid { grid-template-columns: 1fr; }
      .form-row { grid-template-columns: 1fr; }
      .section-title { font-size: 1.9rem; }
      .footer-bar { flex-direction: column; gap: 1rem; padding: 1.5rem; text-align: center; }
      .ps-avatar-row { gap: 10px; }
      .robot-bubble-text { font-size: 1rem; }
    }

    /* ══ SCROLL TO TOP ══ */
    .scroll-to-top {
      position: fixed;
      bottom: 30px;
      right: 30px;
      width: 50px;
      height: 50px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: white;
      border: none;
      border-radius: 50%;
      font-size: 1.2rem;
      cursor: pointer;
      opacity: 0;
      visibility: hidden;
      transform: translateY(20px);
      transition: all 0.3s ease;
      z-index: 10000;
      box-shadow: 0 4px 15px rgba(74,144,226,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .scroll-to-top.visible {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }
    .scroll-to-top:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 25px rgba(74,144,226,0.4);
      background: linear-gradient(135deg, var(--secondary), var(--primary));
    }
    .scroll-to-top:active { transform: translateY(-1px); }
  `]
})
export class HomeComponent implements OnInit, AfterViewInit {

  showScrollButton = false;

  @ViewChild('robotCanvas')   canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('nameInput')     nameInput!: ElementRef<HTMLInputElement>;
  @ViewChild('emailInput')    emailInput!: ElementRef<HTMLInputElement>;
  @ViewChild('subjectInput')  subjectInput!: ElementRef<HTMLInputElement>;
  @ViewChild('messageInput')  messageInput!: ElementRef<HTMLTextAreaElement>;
  @ViewChild('psRow')         psRow!: ElementRef<HTMLDivElement>;
  @ViewChild('psCard')        psCard!: ElementRef<HTMLDivElement>;
  @ViewChild('psCardAvatar')  psCardAvatar!: ElementRef<HTMLDivElement>;
  @ViewChild('psName')        psName!: ElementRef<HTMLParagraphElement>;
  @ViewChild('psRole')        psRole!: ElementRef<HTMLParagraphElement>;
  @ViewChild('psDots')        psDots!: ElementRef<HTMLDivElement>;
  @ViewChild('psContinueBtn') psContinueBtn!: ElementRef<HTMLButtonElement>;

  private readonly clubService        = inject(ClubService);
  private readonly eventService       = inject(EventService);
  private readonly publicationService = inject(PublicationService);
  private readonly activityFeedService = inject(ActivityFeedService);
  // ✅ FIX: inject ElementRef pour accéder au :host scrollable
  private readonly elRef              = inject(ElementRef);

  recentActivities:   RecentActivity[] = [];
  recentPublications: Publication[]    = [];
  loading = true;
  error   = '';

  allClubs:     ClubResponse[] = [];
  clubsLoading = true;

  private psSelected = 3;
  private readonly profiles = PS_PROFILES;

  getCatColor(cat: string | undefined)    { return getCatMeta(cat).color;    }
  getCatGradient(cat: string | undefined) { return getCatMeta(cat).gradient; }
  getCatBg(cat: string | undefined)       { return getCatMeta(cat).bg;       }
  getCatIcon(cat: string | undefined)     { return getCatMeta(cat).icon;     }
  getCatLabel(cat: string | undefined)    { return getCatMeta(cat).label;    }

  getProgressWidth(memberCount: number = 0): string {
    const pct = Math.min(100, Math.max(8, (memberCount / 100) * 100));
    return pct + '%';
  }

  // ✅ FIX PRINCIPAL : écouter le scroll sur :host (pas window)
  // Le :host a overflow-y: auto → c'est lui le vrai conteneur scrollable.
  // @HostListener('window:scroll') ne fire jamais dans ce cas.
  @HostListener('scroll', ['$event.currentTarget'])
  onHostScroll(target: HTMLElement): void {
    this.showScrollButton = target.scrollTop > 300;
  }

  // ✅ FIX : scroll vers le haut du :host, pas de window
  scrollToTop(): void {
    this.elRef.nativeElement.scrollTo({ top: 0, behavior: 'smooth' });
  }

  ngOnInit(): void {
    this.loadAllClubs();
    this.loadRecentActivities();
    this.loadRecentPublications();
  }

  async ngAfterViewInit(): Promise<void> {
    try {
      const { Application } = await import('@splinetool/runtime');
      const spline = new Application(this.canvasRef.nativeElement);
      await spline.load('https://prod.spline.design/NEfCcETSZhLMoI90/scene.splinecode');
    } catch (err) {
      console.error('Spline robot failed to load:', err);
    }
    this.renderProfileSelector();
  }

  private loadAllClubs(): void {
    this.clubsLoading = true;
    this.clubService.getAll().subscribe({
      next: (clubs: ClubResponse[]) => { this.allClubs = clubs || []; this.clubsLoading = false; },
      error: (e: any) => { console.error('Error loading clubs for showcase:', e); this.clubsLoading = false; }
    });
  }

  private renderProfileSelector(): void {
    this.renderAvatars();
    this.renderDots();
    this.updateCard();
  }

  private renderAvatars(): void {
    const row = this.psRow?.nativeElement;
    if (!row) return;
    row.innerHTML = '';
    this.profiles.forEach((profile, index) => {
      const distFromCenter = Math.abs(index - 2);
      const isSelected     = profile.id === this.psSelected;
      const scale          = isSelected ? 1.15 : 1 - distFromCenter * 0.06;
      const opacity        = isSelected ? 1    : 0.5 + (2 - distFromCenter) * 0.18;
      const size           = isSelected ? 88   : 72 - distFromCenter * 4;
      const item = document.createElement('div');
      item.className = 'ps-avatar-item';
      item.style.transform = `scale(${scale})`;
      item.style.opacity   = String(opacity);
      const wrap = document.createElement('div');
      wrap.className = 'ps-avatar-wrap';
      if (isSelected) {
        const ring = document.createElement('div');
        ring.className = 'ps-avatar-selected-ring';
        ring.style.background = `linear-gradient(135deg, ${profile.color}55, ${profile.color}22)`;
        ring.style.boxShadow  = `0 0 20px ${profile.color}66`;
        wrap.appendChild(ring);
      }
      const circle = document.createElement('div');
      circle.className = 'ps-avatar-circle';
      circle.style.width           = `${size}px`;
      circle.style.height          = `${size}px`;
      circle.style.backgroundColor = `${profile.color}22`;
      circle.style.borderColor     = isSelected ? profile.color : 'rgba(255,255,255,0.9)';
      circle.style.borderRadius    = isSelected ? '20px' : '14px';
      circle.style.boxShadow       = isSelected ? `0 8px 28px ${profile.color}55` : '0 2px 10px rgba(0,0,0,0.06)';
      const img = document.createElement('img');
      img.src = profile.img; img.alt = profile.name;
      img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
      img.onerror = () => { circle.innerHTML = `<span style="font-size:1.6rem;font-weight:700;color:${profile.color}">${profile.name[0]}</span>`; };
      circle.appendChild(img); wrap.appendChild(circle); item.appendChild(wrap);
      const label = document.createElement('span');
      label.className   = 'ps-avatar-label';
      label.textContent = profile.name;
      label.style.opacity = isSelected ? '1' : '0';
      label.style.color   = isSelected ? profile.color : 'var(--muted)';
      item.appendChild(label);
      item.addEventListener('click', () => { this.psSelected = profile.id; this.renderProfileSelector(); });
      row.appendChild(item);
    });
  }

  private renderDots(): void {
    const container = this.psDots?.nativeElement;
    if (!container) return;
    container.innerHTML = '';
    const selected = this.profiles.find(p => p.id === this.psSelected)!;
    this.profiles.forEach(p => {
      const dot = document.createElement('div');
      dot.className             = 'ps-dot';
      dot.style.width           = p.id === this.psSelected ? '22px' : '6px';
      dot.style.backgroundColor = p.id === this.psSelected ? selected.color : 'rgba(74,144,226,0.2)';
      dot.style.opacity         = p.id === this.psSelected ? '1' : '0.6';
      dot.addEventListener('click', () => { this.psSelected = p.id; this.renderProfileSelector(); });
      container.appendChild(dot);
    });
  }

  private updateCard(): void {
    const selected = this.profiles.find(p => p.id === this.psSelected);
    if (!selected) return;
    if (this.psCardAvatar?.nativeElement) {
      const av = this.psCardAvatar.nativeElement;
      av.style.backgroundColor = `${selected.color}22`;
      av.style.borderColor     = `${selected.color}44`;
      av.innerHTML = `<img src="${selected.img}" alt="${selected.name}" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.parentElement.innerHTML='<span style=font-size:1.4rem;font-weight:700;color:${selected.color}>${selected.name[0]}</span>'" />`;
    }
    if (this.psName?.nativeElement) this.psName.nativeElement.textContent = selected.name;
    if (this.psRole?.nativeElement) { this.psRole.nativeElement.textContent = selected.role; this.psRole.nativeElement.style.color = selected.color; }
    if (this.psCard?.nativeElement) this.psCard.nativeElement.style.borderLeft = `4px solid ${selected.color}`;
  }

  sendEmail(event: Event): void {
    event.preventDefault();
    const name    = this.nameInput.nativeElement.value.trim();
    const email   = this.emailInput.nativeElement.value.trim();
    const subject = this.subjectInput.nativeElement.value.trim();
    const message = this.messageInput.nativeElement.value.trim();
    if (!name || !email || !subject || !message) { alert('Veuillez remplir tous les champs.'); return; }
    const body = `Nom: ${name}%0AEmail: ${email}%0A%0AMessage:%0A${encodeURIComponent(message)}`;
    window.location.href = `mailto:SAFAA.MOUFLIH.ESTN24@ump.ac.ma?subject=${encodeURIComponent(subject)}&body=${body}`;
  }

  private loadRecentActivities(): void {
    this.loading = true; this.error = '';
    
    // Use real activity feed service
    this.activityFeedService.getRecentActivities(10).subscribe({
      next: (activities: ActivityItem[]) => {
        // Transform ActivityItem to RecentActivity format for compatibility with existing template
        this.recentActivities = activities.slice(0, 6).map((activity: ActivityItem) => ({
          club: { id: activity.clubId, name: activity.clubName, isActive: true } as ClubResponse,
          activity: {
            title: activity.title,
            date: this.formatActivityDate(activity.date),
            description: this.getActivityDescription(activity.type),
            participants: this.getParticipantCount(activity.type),
            reviews: this.getDefaultReviews()
          }
        }));
        this.loading = false;
      },
      error: (e: any) => { 
        console.error('Error loading activities:', e); 
        this.error = 'Erreur lors du chargement des activités récentes'; 
        this.loading = false; 
      }
    });
  }

  private loadRecentPublications(): void {
    this.publicationService.getPublications().subscribe({
      next: (publications: Publication[]) => { this.recentPublications = publications.slice(0, 3); },
      error: (e: any) => console.error('Erreur chargement publications:', e)
    });
  }

  private generateMockActivity(clubName: string): any {
    const activities = [
      { title: 'Atelier de développement web',   date: '15 Mars 2024', description: 'Formation intensive sur les dernières technologies web avec projets pratiques.', participants: 25, reviews: [{ author: 'Marie Dupont',   rating: 5, comment: 'Excellent atelier!' }] },
      { title: 'Compétition de programmation',   date: '20 Mars 2024', description: 'Tournoi interne de programmation avec défis algorithmiques.',                    participants: 30, reviews: [{ author: 'Jean Martin',     rating: 4, comment: 'Très stimulant!'  }] },
      { title: 'Workshop Design UX/UI',          date: '25 Mars 2024', description: 'Apprentissage des principes de design et création d\'interfaces.',                participants: 20, reviews: [{ author: 'Sophie Laurent', rating: 5, comment: 'Super workshop!'  }] }
    ];
    return activities[Math.floor(Math.random() * activities.length)];
  }

  formatPublicationTime(publishedTime?: string): string {
    if (!publishedTime) return 'Maintenant';
    const now       = new Date();
    const published = new Date(publishedTime);
    const diffMs    = now.getTime() - published.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays  = Math.floor(diffHours / 24);
    if (diffHours < 1)  return 'Il y a quelques minutes';
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays === 1) return 'Hier';
    if (diffDays < 7)   return `Il y a ${diffDays} jours`;
    return published.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  // Utility methods for ActivityFeedService integration
  private formatActivityDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  private getActivityDescription(type: string): string {
    const descriptions: Record<string, string> = {
      'EVENT': 'Un nouvel événement a été créé avec succès',
      'POST': 'Une nouvelle publication a été partagée',
      'REALISATION': 'Une nouvelle réalisation a été ajoutée',
      'VIDEO': 'Un nouveau projet vidéo a été complété'
    };
    return descriptions[type] || 'Nouvelle activité';
  }

  private getParticipantCount(type: string): number {
    const counts: Record<string, number> = {
      'EVENT': 25,
      'POST': 0,
      'REALISATION': 15,
      'VIDEO': 10
    };
    return counts[type] || 0;
  }

  private getDefaultReviews(): Array<{ author: string; rating: number; comment: string; }> {
    return [{
      author: 'Membre du club',
      rating: 5,
      comment: 'Excellent!'
    }];
  }
}