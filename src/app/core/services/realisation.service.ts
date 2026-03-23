import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Realisation {
  id: number;
  clubId: number;
  title: string;
  description: string;
  date: string;
  images: string[];
  videos: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRealisationRequest {
  clubId: number;
  title: string;
  description: string;
  date: string;
  images: string[];
  videos: string[];
}

export interface UpdateRealisationRequest {
  title?: string;
  description?: string;
  date?: string;
  images?: string[];
  videos?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class RealisationService {
  private readonly apiUrl = `${environment.apiUrl}/realisations`;

  constructor(private http: HttpClient) {}

  getAllRealisations(): Observable<Realisation[]> {
    return this.http.get<Realisation[]>(this.apiUrl);
  }

  getRealisationsByClub(clubId: number): Observable<Realisation[]> {
    return this.http.get<Realisation[]>(`${this.apiUrl}/club/${clubId}`);
  }

  getRealisationById(id: number): Observable<Realisation> {
    return this.http.get<Realisation>(`${this.apiUrl}/${id}`);
  }

  createRealisation(realisation: CreateRealisationRequest): Observable<Realisation> {
    return this.http.post<Realisation>(this.apiUrl, realisation);
  }

  updateRealisation(id: number, realisation: UpdateRealisationRequest): Observable<Realisation> {
    return this.http.put<Realisation>(`${this.apiUrl}/${id}`, realisation);
  }

  deleteRealisation(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
