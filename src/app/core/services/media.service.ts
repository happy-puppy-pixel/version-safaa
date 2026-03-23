import { Injectable } from '@angular/core';
import { HttpClient, HttpEventType, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MediaItem {
  id: number;
  clubId: number;
  eventId: number;
  mediaType: 'IMAGE' | 'VIDEO';
  title: string;
  description: string;
  fileUrl: string;
  thumbnailUrl?: string;
  targetLocation: 'HOME' | 'CLUB' | 'EVENT';
  targetClubId?: number;
  targetEventId?: number;
  tags?: string[];
  isFeatured: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface MediaUploadRequest {
  title: string;
  description: string;
  targetLocation: 'HOME' | 'CLUB' | 'EVENT';
  targetClubId?: number;
  targetEventId?: number;
  tags?: string[];
  isFeatured?: boolean;
}

export interface UploadProgress {
  progress: number;
  loaded: number;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class MediaService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAllMedia(): Observable<MediaItem[]> {
    return this.http.get<MediaItem[]>(`${this.apiUrl}/media`);
  }

  getHomeMedia(): Observable<MediaItem[]> {
    return this.http.get<MediaItem[]>(`${this.apiUrl}/media/home`);
  }

  getClubMedia(clubId: number): Observable<MediaItem[]> {
    return this.http.get<MediaItem[]>(`${this.apiUrl}/media/club/${clubId}`);
  }

  getEventMedia(eventId: number): Observable<MediaItem[]> {
    return this.http.get<MediaItem[]>(`${this.apiUrl}/media/event/${eventId}`);
  }

  getFeaturedMedia(): Observable<MediaItem[]> {
    return this.http.get<MediaItem[]>(`${this.apiUrl}/media/featured`);
  }

  getMediaById(id: number): Observable<MediaItem> {
    return this.http.get<MediaItem>(`${this.apiUrl}/media/${id}`);
  }

  uploadMedia(file: File, request: MediaUploadRequest): Observable<MediaItem> {
    const formData = new FormData();
    
    formData.append('file', file);
    formData.append('title', request.title);
    formData.append('description', request.description);
    formData.append('targetLocation', request.targetLocation);
    
    if (request.targetClubId) {
      formData.append('targetClubId', request.targetClubId.toString());
    }
    
    if (request.targetEventId) {
      formData.append('targetEventId', request.targetEventId.toString());
    }
    
    if (request.tags) {
      request.tags.forEach(tag => formData.append('tags', tag));
    }
    
    if (request.isFeatured) {
      formData.append('isFeatured', request.isFeatured.toString());
    }

    return this.http.post<MediaItem>(`${this.apiUrl}/media/upload`, formData);
  }

  uploadMediaWithProgress(file: File, request: MediaUploadRequest): Observable<{ progress: UploadProgress; item?: MediaItem }> {
    const formData = new FormData();
    
    formData.append('file', file);
    formData.append('title', request.title);
    formData.append('description', request.description);
    formData.append('targetLocation', request.targetLocation);
    
    if (request.targetClubId) {
      formData.append('targetClubId', request.targetClubId.toString());
    }
    
    if (request.targetEventId) {
      formData.append('targetEventId', request.targetEventId.toString());
    }
    
    if (request.tags) {
      request.tags.forEach(tag => formData.append('tags', tag));
    }
    
    if (request.isFeatured) {
      formData.append('isFeatured', request.isFeatured.toString());
    }

    const req = new HttpRequest('POST', `${this.apiUrl}/media/upload`, formData, {
      reportProgress: true
    });

    return new Observable<{ progress: UploadProgress; item?: MediaItem }>(observer => {
      this.http.request<MediaItem>(req).subscribe({
        next: (event) => {
          if (event.type === HttpEventType.UploadProgress) {
            const progress = this.getUploadProgress(event);
            if (progress) {
              observer.next({ progress });
            }
          } else if (event.type === HttpEventType.Response && event.body) {
            observer.next({ progress: { progress: 100, loaded: event.body.viewCount || 0, total: event.body.viewCount || 0 }, item: event.body });
            observer.complete();
          }
        },
        error: (err) => observer.error(err),
        complete: () => observer.complete()
      });
    });
  }

  updateMedia(id: number, request: MediaUploadRequest): Observable<MediaItem> {
    return this.http.put<MediaItem>(`${this.apiUrl}/media/${id}`, request);
  }

  deleteMedia(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/media/${id}`);
  }

  featureMedia(id: number): Observable<MediaItem> {
    return this.http.post<MediaItem>(`${this.apiUrl}/media/${id}/feature`, {});
  }

  unfeatureMedia(id: number): Observable<MediaItem> {
    return this.http.post<MediaItem>(`${this.apiUrl}/media/${id}/unfeature`, {});
  }

  // Helper method to get upload progress from HTTP events
  getUploadProgress(event: any): UploadProgress | null {
    if (event.type === HttpEventType.UploadProgress) {
      return {
        progress: Math.round(100 * event.loaded / event.total),
        loaded: event.loaded,
        total: event.total
      };
    }
    return null;
  }
}
