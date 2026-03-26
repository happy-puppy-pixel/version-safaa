import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ClubService, ClubResponse } from '../../core/services/club.service';
import { EventService } from '../../core/services/event.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-create-event',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-event.component.html',
  styleUrls: ['./create-event.component.scss']
})
export class CreateEventComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly clubService = inject(ClubService);
  private readonly eventService = inject(EventService);
  private readonly auth = inject(AuthService);

  eventForm: FormGroup;
  clubs: ClubResponse[] = [];
  loading = false;
  submitting = false;

  constructor() {
    this.eventForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      location: ['', Validators.required],
      maxParticipants: ['', [Validators.required, Validators.min(1)]],
      clubId: ['', Validators.required],
      eventType: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.loadClubs();
  }

  loadClubs(): void {
    this.clubService.getAll().subscribe({
      next: (clubs) => {
        this.clubs = clubs || [];
      },
      error: (error) => {
        console.error('Error loading clubs:', error);
      }
    });
  }

  onSubmit(): void {
    if (this.eventForm.invalid) {
      this.markFormGroupTouched(this.eventForm);
      return;
    }

    this.submitting = true;
    const formValue = this.eventForm.value;
    
    // Combine date and time
    const eventDateTime = new Date(formValue.date);
    const [hours, minutes] = formValue.time.split(':');
    eventDateTime.setHours(parseInt(hours), parseInt(minutes));

    const eventData = {
      title: formValue.title,
      description: formValue.description,
      date: eventDateTime.toISOString(),
      location: formValue.location,
      maxParticipants: parseInt(formValue.maxParticipants),
      clubId: parseInt(formValue.clubId),
      eventType: formValue.eventType
    };

    this.eventService.createEvent(eventData).subscribe({
      next: () => {
        this.submitting = false;
        alert('Événement créé avec succès!');
        this.router.navigate(['/events']);
      },
      error: (error: any) => {
        this.submitting = false;
        console.error('Error creating event:', error);
        alert(error.error?.message || 'Erreur lors de la création de l\'événement');
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/events']);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}