import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="access-denied-page">
      <div class="access-denied-card">
        <div class="icon-wrap">🔒</div>
        <h1>Accès refusé</h1>
        <p>Vous n'avez pas les permissions nécessaires pour accéder à cette page.</p>
        <a routerLink="/" class="btn-home">Retour à l'accueil</a>
      </div>
    </div>
  `,
  styles: [`
    .access-denied-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8f9fa;
      font-family: 'Segoe UI', sans-serif;
    }
    .access-denied-card {
      background: #fff;
      border-radius: 20px;
      padding: 3rem 4rem;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0,0,0,0.08);
      max-width: 420px;
    }
    .icon-wrap {
      font-size: 4rem;
      margin-bottom: 1.5rem;
    }
    h1 {
      font-size: 2rem;
      font-weight: 800;
      color: #333;
      margin-bottom: 1rem;
    }
    p {
      color: #666;
      line-height: 1.7;
      margin-bottom: 2rem;
    }
    .btn-home {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: linear-gradient(135deg, #4A90E2, #50C3C7);
      color: #fff;
      text-decoration: none;
      padding: 0.85rem 2rem;
      border-radius: 50px;
      font-weight: 700;
      transition: all 0.3s;
      box-shadow: 0 6px 18px rgba(74,144,226,0.3);
    }
    .btn-home:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 25px rgba(74,144,226,0.4);
    }
  `]
})
export class AccessDeniedComponent {}
