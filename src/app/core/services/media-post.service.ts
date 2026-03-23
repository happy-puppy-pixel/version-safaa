import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MediaPost {
  id: number;
  clubId: number;
  platform: string;
  title: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';
  likes: number;
  comments: number;
  shares: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMediaPostRequest {
  clubId: number;
  platform: string;
  title: string;
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  status?: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';
  scheduledAt?: string;
}

export interface UpdateMediaPostRequest {
  platform?: string;
  title?: string;
  content?: string;
  imageUrl?: string;
  videoUrl?: string;
  status?: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';
  likes?: number;
  comments?: number;
  shares?: number;
  scheduledAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MediaPostService {
  private readonly apiUrl = `${environment.apiUrl}/posts`;

  constructor(private http: HttpClient) {}

  getAllPosts(): Observable<MediaPost[]> {
    return this.http.get<MediaPost[]>(this.apiUrl);
  }

  getPostsByClub(clubId: number): Observable<MediaPost[]> {
    return this.http.get<MediaPost[]>(`${this.apiUrl}/club/${clubId}`);
  }

  getPublishedPosts(): Observable<MediaPost[]> {
    return this.http.get<MediaPost[]>(`${this.apiUrl}/published`);
  }

  getPublishedPostsByClub(clubId: number): Observable<MediaPost[]> {
    return this.http.get<MediaPost[]>(`${this.apiUrl}/published/club/${clubId}`);
  }

  getPostById(id: number): Observable<MediaPost> {
    return this.http.get<MediaPost>(`${this.apiUrl}/${id}`);
  }

  createPost(post: CreateMediaPostRequest): Observable<MediaPost> {
    return this.http.post<MediaPost>(this.apiUrl, post);
  }

  updatePost(id: number, post: UpdateMediaPostRequest): Observable<MediaPost> {
    return this.http.put<MediaPost>(`${this.apiUrl}/${id}`, post);
  }

  deletePost(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  publishPost(id: number): Observable<MediaPost> {
    return this.http.patch<MediaPost>(`${this.apiUrl}/${id}/publish`, {});
  }

  getPostsByStatus(status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED'): Observable<MediaPost[]> {
    return this.http.get<MediaPost[]>(`${this.apiUrl}/status/${status}`);
  }
}
