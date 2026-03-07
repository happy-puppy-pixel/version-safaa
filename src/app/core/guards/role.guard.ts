import { inject } from '@angular/core';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { RoleService } from '../services/role.service';
import { AuthService } from '../services/auth.service';

export const RoleGuard = (route: ActivatedRouteSnapshot) => {
  const router = inject(Router);
  const roleService = inject(RoleService);
  const authService = inject(AuthService);

  const user = authService.getCurrentUser();
  if (!user) {
    router.navigate(['/login']);
    return false;
  }

  const userRole = roleService.getCurrentUserRole();
  const requiredRoles = route.data['roles'] as string[];

  if (!userRole || !requiredRoles.includes(userRole.role)) {
    // Rediriger vers le dashboard approprié
    const dashboardRoute = roleService.getDashboardRoute();
    router.navigate([dashboardRoute]);
    return false;
  }

  return true;
};
