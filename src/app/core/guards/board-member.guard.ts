import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class BoardMemberGuard {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(): boolean {
    // Permet l'accès aux membres du bureau ET aux admins
    if (this.auth.isBoardMember() || this.auth.isAdmin()) {
      return true;
    }

    this.router.navigate(['/access-denied']);
    return false;
  }
}
