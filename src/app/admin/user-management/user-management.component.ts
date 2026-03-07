import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-page">
      <h1>Gestion des Utilisateurs (Admin)</h1>
      <!-- Interface de gestion des utilisateurs -->
    </div>
  `,
  styles: [`
    .admin-page {
      max-width: 1400px;
    }
  `]
})
export class UserManagementComponent {
  private readonly userService = inject(UserService);
}
