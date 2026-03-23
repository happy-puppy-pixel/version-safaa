import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

/**
 * Reusable club card: image, name, description, members count.
 * Optional link (route) makes the card clickable.
 */
@Component({
  selector: 'app-club-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (route(); as r) {
      <a [routerLink]="r" class="club-card club-card--link">
        <div class="club-card-image">
          <img [src]="imageUrl()" [alt]="name()" />
        </div>
        <div class="club-card-content">
          <h3 class="club-card-name">{{ name() }}</h3>
          <p class="club-card-description">{{ description() }}</p>
          <div class="club-card-meta">
            <span><i class="fas fa-users"></i> {{ membersCount() }} membres</span>
          </div>
        </div>
      </a>
    } @else {
      <div class="club-card">
        <div class="club-card-image">
          <img [src]="imageUrl()" [alt]="name()" />
        </div>
        <div class="club-card-content">
          <h3 class="club-card-name">{{ name() }}</h3>
          <p class="club-card-description">{{ description() }}</p>
          <div class="club-card-meta">
            <span><i class="fas fa-users"></i> {{ membersCount() }} membres</span>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .club-card {
      background: var(--white, #fff);
      border-radius: var(--border-radius, 12px);
      overflow: hidden;
      box-shadow: 0 4px 16px var(--shadow, rgba(0,0,0,0.06));
      transition: var(--transition, all 0.3s ease);
      display: flex;
      flex-direction: column;
      text-decoration: none;
      color: inherit;
    }
    .club-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px var(--shadow-hover, rgba(0,0,0,0.12));
    }
    .club-card--link {
      cursor: pointer;
    }
    .club-card-image {
      height: 140px;
      overflow: hidden;
      background: var(--border, #E5E7EB);
    }
    .club-card-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .club-card-content {
      padding: 1rem 1.25rem;
      flex: 1;
    }
    .club-card-name {
      font-size: 1.15rem;
      font-weight: 700;
      margin: 0 0 0.5rem;
      color: var(--text, #1B1D20);
    }
    .club-card-description {
      font-size: 0.9rem;
      color: var(--text-light, #6B7280);
      line-height: 1.4;
      margin: 0 0 0.75rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .club-card-meta {
      font-size: 0.85rem;
      color: var(--text-light, #6B7280);
    }
    .club-card-meta i {
      margin-right: 0.35rem;
      color: var(--primary, #87CEEB);
    }
  `]
})
export class ClubCardComponent {
  name = input.required<string>();
  description = input<string>('');
  imageUrl = input<string>('/assets/default-club.jpg');
  membersCount = input<number>(0);
  /** If set, card is a link to this route (array or string) */
  route = input<string | unknown[] | null>(null);
}
