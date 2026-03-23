import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ActivityItem {
  clubId: number;
  clubName: string;
  type: 'EVENT' | 'POST' | 'REALISATION' | 'VIDEO';
  title: string;
  date: string;
  entityId: number;
}

@Injectable({
  providedIn: 'root'
})
export class ActivityFeedService {
  private apiUrl = 'http://localhost:8080/api/activities';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getRecentActivities(limit: number = 10): Observable<ActivityItem[]> {
    return this.http.get<ActivityItem[]>(`${this.apiUrl}/recent?limit=${limit}`, { headers: this.getAuthHeaders() });
  }
}
