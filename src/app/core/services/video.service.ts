import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface VideoResponse {
  id: number;
  clubId: number;
  title: string;
  description: string;
  category: string;
  thumbnailUrl?: string;
  estimatedDuration: number; // in minutes
  status: 'PLANNING' | 'IN_PRODUCTION' | 'EDITING' | 'COMPLETED';
  progress: number; // 0-100
  timelineScenario?: string;
  timelineShooting?: string;
  timelineEditing?: string;
  timelineFinalization?: string;
  createdAt: string;
}

export interface CreateVideoRequest {
  clubId: number;
  title: string;
  description: string;
  category: string;
  thumbnailUrl?: string;
  estimatedDuration: number;
  status: 'PLANNING' | 'IN_PRODUCTION' | 'EDITING' | 'COMPLETED';
  progress?: number;
  timelineScenario?: string;
  timelineShooting?: string;
  timelineEditing?: string;
  timelineFinalization?: string;
}

export interface UpdateVideoRequest extends Partial<CreateVideoRequest> {
  progress?: number;
  status?: 'PLANNING' | 'IN_PRODUCTION' | 'EDITING' | 'COMPLETED';
}

@Injectable({
  providedIn: 'root'
})
export class VideoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/videos`;

  // ── CRUD OPERATIONS ──

  getAll(): Observable<VideoResponse[]> {
    return this.http.get<VideoResponse[]>(this.apiUrl);
  }

  getById(id: number): Observable<VideoResponse> {
    return this.http.get<VideoResponse>(`${this.apiUrl}/${id}`);
  }

  getByClub(clubId: number): Observable<VideoResponse[]> {
    return this.http.get<VideoResponse[]>(`${this.apiUrl}/club/${clubId}`);
  }

  create(video: CreateVideoRequest): Observable<VideoResponse> {
    return this.http.post<VideoResponse>(this.apiUrl, video);
  }

  update(id: number, video: UpdateVideoRequest): Observable<VideoResponse> {
    return this.http.put<VideoResponse>(`${this.apiUrl}/${id}`, video);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // ── PROGRESS MANAGEMENT ──

  updateProgress(id: number, progress: number): Observable<VideoResponse> {
    return this.http.patch<VideoResponse>(`${this.apiUrl}/${id}/progress`, { progress });
  }

  updateStatus(id: number, status: 'PLANNING' | 'IN_PRODUCTION' | 'EDITING' | 'COMPLETED'): Observable<VideoResponse> {
    return this.http.patch<VideoResponse>(`${this.apiUrl}/${id}/status`, { status });
  }

  // ── FILTERING ──

  getByStatus(status: string): Observable<VideoResponse[]> {
    return this.http.get<VideoResponse[]>(`${this.apiUrl}?status=${status}`);
  }

  getByCategory(category: string): Observable<VideoResponse[]> {
    return this.http.get<VideoResponse[]>(`${this.apiUrl}?category=${category}`);
  }
}
