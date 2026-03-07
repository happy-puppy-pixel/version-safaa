import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { RoleService } from '../core/services/role.service';

@Component({
  selector: 'app-dashboard-redirect',
  standalone: true,
  template: `
    <div class="loading-container">
      <div class="spinner"></div>
      <p>Redirection vers votre tableau de bord...</p>
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
    }
    .spinner {
      width: 50px;
      height: 50px;
      border: 5px solid #f3f3f3;
      border-top: 5px solid #87CEEB;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 20px;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `]
})
export class DashboardRedirectComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly roleService = inject(RoleService);

  ngOnInit(): void {
    // ✅ Récupérer la route depuis RoleService
    const route = this.roleService.getDashboardRoute();

    // ✅ S'assurer que la route commence par '/'
    const redirectRoute = route.startsWith('/') ? route : `/${route}`;

    console.log('🔄 Redirection vers:', redirectRoute);
    this.router.navigate([redirectRoute]);
  }
}
