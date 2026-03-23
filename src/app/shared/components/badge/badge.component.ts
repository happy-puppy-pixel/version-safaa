import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Notification / status badge.
 * Variants: primary, success, warning, danger, default
 */
@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge badge--{{ variant() }}" [class.badge--dot]="dot()">
      @if (dot()) {
        <span class="badge-dot"></span>
      }
      <ng-content />
    </span>
  `,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.35rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    .badge--primary {
      background: rgba(135, 206, 235, 0.15);
      color: var(--primary-dark, #5BA0C0);
    }
    .badge--success {
      background: rgba(46, 213, 115, 0.15);
      color: #26c965;
    }
    .badge--warning {
      background: rgba(255, 165, 2, 0.15);
      color: #e69500;
    }
    .badge--danger {
      background: rgba(255, 107, 107, 0.15);
      color: var(--danger, #FF6B6B);
    }
    .badge--default {
      background: var(--border, #E5E7EB);
      color: var(--text-light, #6B7280);
    }
    .badge-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }
    .badge--dot {
      padding-left: 0.5rem;
    }
  `]
})
export class BadgeComponent {
  variant = input<'primary' | 'success' | 'warning' | 'danger' | 'default'>('default');
  dot = input<boolean>(false);
}
