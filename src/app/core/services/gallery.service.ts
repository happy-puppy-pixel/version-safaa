import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GalleryItem {
  id: number;
  clubId: number;
  title: string;
  fileUrl: string;
  fileType: 'IMAGE' | 'VIDEO';
  createdAt: string;
  updatedAt: string;
}

export interface CreateGalleryRequest {
  clubId: number;
  title: string;
  fileUrl: string;
  fileType: 'IMAGE' | 'VIDEO';
}

@Injectable({
  providedIn: 'root'
})
export class GalleryService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getImages(clubId: number): Observable<GalleryItem[]> {
    return this.http.get<GalleryItem[]>(`${this.apiUrl}/gallery/club/${clubId}/images`);
  }

  getVideos(clubId: number): Observable<GalleryItem[]> {
    return this.http.get<GalleryItem[]>(`${this.apiUrl}/gallery/club/${clubId}/videos`);
  }

  getAllGallery(clubId: number): Observable<GalleryItem[]> {
    return this.http.get<GalleryItem[]>(`${this.apiUrl}/gallery/club/${clubId}`);
  }

  create(item: CreateGalleryRequest): Observable<GalleryItem> {
    return this.http.post<GalleryItem>(`${this.apiUrl}/gallery`, item);
  }

  update(id: number, item: Partial<CreateGalleryRequest>): Observable<GalleryItem> {
    return this.http.put<GalleryItem>(`${this.apiUrl}/gallery/${id}`, item);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/gallery/${id}`);
  }
}
