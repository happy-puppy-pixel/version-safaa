import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PostResponse {
  id: number;
  clubId: number;
  platform: 'FACEBOOK' | 'INSTAGRAM' | 'LINKEDIN' | 'TWITTER';
  title: string;
  content: string;
  imageUrl?: string;
  scheduledAt?: string;
  publishedAt?: string;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';
  likes: number;
  comments: number;
  shares: number;
  views: number;
  createdAt: string;
}

export interface CreatePostRequest {
  clubId: number;
  platform: 'FACEBOOK' | 'INSTAGRAM' | 'LINKEDIN' | 'TWITTER';
  title: string;
  content: string;
  imageUrl?: string;
  scheduledAt?: string;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';
}

export interface UpdatePostRequest extends Partial<CreatePostRequest> {
  status?: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';
}

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/posts`;

  // ── CRUD OPERATIONS ──

  getAll(): Observable<PostResponse[]> {
    return this.http.get<PostResponse[]>(this.apiUrl);
  }

  getById(id: number): Observable<PostResponse> {
    return this.http.get<PostResponse>(`${this.apiUrl}/${id}`);
  }

  getByClub(clubId: number): Observable<PostResponse[]> {
    return this.http.get<PostResponse[]>(`${this.apiUrl}/club/${clubId}`);
  }

  create(post: CreatePostRequest): Observable<PostResponse> {
    return this.http.post<PostResponse>(this.apiUrl, post);
  }

  update(id: number, post: UpdatePostRequest): Observable<PostResponse> {
    return this.http.put<PostResponse>(`${this.apiUrl}/${id}`, post);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // ── ADDITIONAL OPERATIONS ──

  publish(id: number): Observable<PostResponse> {
    return this.http.patch<PostResponse>(`${this.apiUrl}/${id}/publish`, {});
  }

  unpublish(id: number): Observable<PostResponse> {
    return this.http.patch<PostResponse>(`${this.apiUrl}/${id}/unpublish`, {});
  }

  schedule(id: number, scheduledAt: string): Observable<PostResponse> {
    return this.http.patch<PostResponse>(`${this.apiUrl}/${id}/schedule`, { scheduledAt });
  }

  // ── FILTERING ──

  getByPlatform(platform: string): Observable<PostResponse[]> {
    return this.http.get<PostResponse[]>(`${this.apiUrl}?platform=${platform}`);
  }

  getByStatus(status: string): Observable<PostResponse[]> {
    return this.http.get<PostResponse[]>(`${this.apiUrl}?status=${status}`);
  }
}
