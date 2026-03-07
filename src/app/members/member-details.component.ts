import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MembershipService, MembershipResponse } from '../core/services/membership.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-member-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="loading">Chargement...</div>
    <div *ngIf="!loading && member">
      <h2>Détails de {{ member.studentFirstName }} {{ member.studentLastName }}</h2>
      <p>Email: {{ member.studentEmail }}</p>
      <p>Club: {{ member.clubName }}</p>
      <p>Statut: {{ member.status }}</p>
      <p>Date début: {{ member.startDate | date:'dd/MM/yyyy' }}</p>
      <p>Date fin: {{ member.endDate ? (member.endDate | date:'dd/MM/yyyy') : '—' }}</p>
    </div>
  `
})
export class MemberDetailsComponent implements OnInit {
  private membershipService = inject(MembershipService);
  private route = inject(ActivatedRoute);

  member: MembershipResponse | null = null;
  loading = true;

  ngOnInit(): void {
    const memberId = this.route.snapshot.paramMap.get('id');
    if (memberId) {
      this.membershipService.getById(memberId).subscribe({
        next: (m) => { this.member = m; this.loading = false; },
        error: () => { this.loading = false; }
      });
    }
  }
}
