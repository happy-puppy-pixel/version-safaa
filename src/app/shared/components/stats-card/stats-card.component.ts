import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Reusable stats card: icon + number + label.
 * Uses project CSS variables (--primary, --accent, --white, etc.)
 */
@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stats-card" [class.loading]="loading()">
      @if (loading()) {
        <div class="stats-spinner"><i class="fas fa-spinner fa-spin"></i></div>
      } @else {
        <div class="stats-icon" [style.background]="iconColor()">
          <i [class]="icon()"></i>
        </div>
        <div class="stats-content">
          <span class="stats-value">{{ value() }}</span>
          <span class="stats-label">{{ label() }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .stats-card {
      background: var(--white, #fff);
      padding: 1.25rem 1.5rem;
      border-radius: var(--border-radius, 12px);
      box-shadow: 0 4px 16px var(--shadow, rgba(0,0,0,0.06));
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: var(--transition, all 0.3s ease);
    }
    .stats-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px var(--shadow-hover, rgba(0,0,0,0.12));
    }
    .stats-card.loading {
      min-height: 80px;
      justify-content: center;
    }
    .stats-spinner {
      font-size: 1.5rem;
      color: var(--accent, #FFD700);
    }
    .stats-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .stats-icon i {
      font-size: 1.25rem;
      color: #fff;
    }
    .stats-content {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .stats-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--text, #1B1D20);
      line-height: 1.2;
    }
    .stats-label {
      font-size: 0.9rem;
      color: var(--text-light, #6B7280);
      font-weight: 500;
    }
  `]
})
export class StatsCardComponent {
  /** Font Awesome icon class, e.g. 'fas fa-users' */
  icon = input<string>('fas fa-chart-line');
  /** Value to display (number or string) */
  value = input<number | string>(0);
  /** Short label under the value */
  label = input<string>('');
  /** Optional background for icon (CSS color or gradient) */
  iconColor = input<string>('linear-gradient(135deg, var(--primary, #87CEEB), var(--primary-dark, #5BA0C0))');
  /** Show loading spinner */
  loading = input<boolean>(false);
}
