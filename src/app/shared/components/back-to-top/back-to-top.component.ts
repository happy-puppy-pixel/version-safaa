import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-back-to-top',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      class="back-to-top-btn" 
      [class.visible]="isVisible"
      (click)="scrollToTop()"
      aria-label="Remonter en haut de la page">
      <i class="fas fa-chevron-up"></i>
    </button>
  `,
  styles: [`
    .back-to-top-btn {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border: none;
      color: white;
      font-size: 1.2rem;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);
      transition: all 0.3s ease;
      opacity: 0;
      visibility: hidden;
      transform: translateY(20px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .back-to-top-btn.visible {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }

    .back-to-top-btn:hover {
      background: linear-gradient(135deg, #5a67d8, #6b46c1);
      transform: translateY(-3px);
      box-shadow: 0 6px 25px rgba(102, 126, 234, 0.4);
    }

    .back-to-top-btn:active {
      transform: translateY(-1px);
    }

    @media (max-width: 768px) {
      .back-to-top-btn {
        bottom: 1.5rem;
        right: 1.5rem;
        width: 45px;
        height: 45px;
        font-size: 1rem;
      }
    }

    @media (max-width: 480px) {
      .back-to-top-btn {
        bottom: 1rem;
        right: 1rem;
        width: 40px;
        height: 40px;
        font-size: 0.9rem;
      }
    }
  `]
})
export class BackToTopComponent {
  isVisible = false;
  private router = inject(Router);

  constructor() {
    this.setupScrollListener();
    this.setupRouterListener();
  }

  private setupScrollListener(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', () => {
        this.checkScrollPosition();
      });
      
      // Vérifier la position initiale
      this.checkScrollPosition();
    }
  }

  private setupRouterListener(): void {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(() => {
      // Réinitialiser l'état lors de la navigation
      this.isVisible = false;
      // Vérifier la position après un court délai pour permettre le rendu
      setTimeout(() => this.checkScrollPosition(), 100);
    });
  }

  private checkScrollPosition(): void {
    if (typeof window !== 'undefined') {
      const scrollThreshold = 300;
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      
      this.isVisible = scrollTop > scrollThreshold;
    }
  }

  scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }
}
