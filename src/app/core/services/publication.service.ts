import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Publication {
  id: number;
  title: string;
  content: string;
  media: any[];
  platform: string;
  status: 'published' | 'scheduled' | 'draft';
  scheduledTime?: string;
  publishedTime?: string;
  mediaCount: number;
  likes: number;
  shares: number;
  comments: number;
  clubId?: number;
  autoPublish: boolean;
  authorName?: string;
  authorRole?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PublicationService {
  private publications = new BehaviorSubject<Publication[]>([]);
  private publications$ = this.publications.asObservable();

  constructor() {
    // Initialiser avec quelques publications de démonstration
    this.initializeMockPublications();
  }

  getPublications(): Observable<Publication[]> {
    return this.publications$;
  }

  addPublication(publication: Publication): void {
    const current = this.publications.value;
    this.publications.next([publication, ...current]);
  }

  updatePublication(id: number, updates: Partial<Publication>): void {
    const current = this.publications.value;
    const index = current.findIndex(p => p.id === id);
    if (index !== -1) {
      current[index] = { ...current[index], ...updates };
      this.publications.next([...current]);
    }
  }

  deletePublication(id: number): void {
    const current = this.publications.value;
    this.publications.next(current.filter(p => p.id !== id));
  }

  getPublishedPublications(): Publication[] {
    return this.publications.value.filter(p => p.status === 'published');
  }

  private initializeMockPublications(): void {
    const mockPublications: Publication[] = [
      {
        id: 1,
        title: 'Nouveau workshop annoncé !',
        content: 'Rejoignez-nous pour un workshop intensif sur les technologies web modernes. Places limitées !',
        media: [],
        platform: 'facebook',
        status: 'published',
        publishedTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        mediaCount: 2,
        likes: 45,
        shares: 12,
        comments: 8,
        autoPublish: true,
        authorName: 'Responsable Média',
        authorRole: 'ESTudeNtClubs'
      },
      {
        id: 2,
        title: 'Concours de programmation',
        content: 'Participez à notre concours annuel de programmation et gagnez des prix fantastiques !',
        media: [],
        platform: 'instagram',
        status: 'published',
        publishedTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        mediaCount: 3,
        likes: 89,
        shares: 23,
        comments: 15,
        autoPublish: true,
        authorName: 'Responsable Média',
        authorRole: 'ESTudeNtClubs'
      }
    ];
    
    this.publications.next(mockPublications);
  }
}
