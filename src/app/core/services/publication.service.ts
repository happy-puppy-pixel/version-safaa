import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface Publication {
  id: number;
  title: string;
  content: string;
  authorName: string;
  authorRole: string;
  platform: 'facebook' | 'instagram' | 'twitter' | 'linkedin';
  publishedTime: string;
  likes: number;
  shares: number;
  comments: number;
  media?: string[];
  mediaCount?: number;
}

@Injectable({
  providedIn: 'root'
})
export class PublicationService {
  private readonly apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);

  constructor() {}

  getPublications(): Observable<Publication[]> {
    // Mock data for now
    const mockPublications: Publication[] = [
      {
        id: 1,
        title: 'Nouvelle campagne de recrutement',
        content: 'Nous sommes ravis d\'annoncer le lancement de notre campagne de recrutement pour l\'année académique 2024-2025. Rejoignez-nous !',
        authorName: 'Responsable Média',
        authorRole: 'ESTudeNtClubs',
        platform: 'facebook',
        publishedTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        likes: 45,
        shares: 12,
        comments: 8,
        media: ['/assets/event1.jpg'],
        mediaCount: 1
      },
      {
        id: 2,
        title: 'Workshop Web Development',
        content: 'Un workshop intense sur les dernières technologies web aura lieu ce samedi. Venez apprendre avec nous !',
        authorName: 'WEBEST Club',
        authorRole: 'Président',
        platform: 'instagram',
        publishedTime: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        likes: 89,
        shares: 23,
        comments: 15,
        media: ['/assets/workshop.jpg'],
        mediaCount: 1
      },
      {
        id: 3,
        title: 'Réunion générale mensuelle',
        content: 'La réunion générale de ce mois traitera des nouveaux projets et des activités à venir. Tous les membres sont invités.',
        authorName: 'Bureau DES Clubs',
        authorRole: 'Administration',
        platform: 'linkedin',
        publishedTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        likes: 34,
        shares: 8,
        comments: 5
      }
    ];
    
    return of(mockPublications);
  }

  createPublication(publication: Omit<Publication, 'id'>): Observable<Publication> {
    // Mock implementation
    const newPublication: Publication = {
      ...publication,
      id: Date.now(),
      publishedTime: new Date().toISOString(),
      likes: 0,
      shares: 0,
      comments: 0
    };
    
    return of(newPublication);
  }

  deletePublication(id: number): Observable<void> {
    // Mock implementation
    return of(void 0);
  }
}
