import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { ClubJoinRequest, CreateClubJoinRequest } from './club-join-request.service';

@Injectable({
  providedIn: 'root'
})
export class MockClubJoinRequestService {
  private requests: ClubJoinRequest[] = [
    {
      id: 1,
      clubId: 1,
      clubName: 'ENACTUS',
      studentName: 'Ahmed Benali',
      email: 'ahmed.benali@estn.ma',
      filiere: 'Génie Informatique',
      motivation: 'Passionné par l\'entrepreneuriat et le développement de projets',
      status: 'PENDING',
      createdAt: new Date().toISOString()
    }
  ];
  private nextId = 2;

  createJoinRequest(request: CreateClubJoinRequest): Observable<ClubJoinRequest> {
    const newRequest: ClubJoinRequest = {
      id: this.nextId++,
      clubId: request.clubId,
      clubName: this.getClubName(request.clubId),
      studentName: request.studentName,
      email: request.email,
      filiere: request.filiere,
      motivation: request.motivation,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    
    this.requests.push(newRequest);
    console.log('Mock: Demande créée:', newRequest);
    
    return of(newRequest).pipe(delay(500)); // Simuler une latence réseau
  }

  getAllRequests(): Observable<ClubJoinRequest[]> {
    console.log('Mock: Récupération des demandes:', this.requests);
    return of(this.requests).pipe(delay(300));
  }

  approveRequest(requestId: number, comments?: string): Observable<ClubJoinRequest> {
    const request = this.requests.find(r => r.id === requestId);
    if (request) {
      request.status = 'APPROVED';
      request.processedAt = new Date().toISOString();
      request.comments = comments;
      console.log('Mock: Demande approuvée:', request);
    }
    return of(request!).pipe(delay(300));
  }

  rejectRequest(requestId: number, comments?: string): Observable<ClubJoinRequest> {
    const request = this.requests.find(r => r.id === requestId);
    if (request) {
      request.status = 'REJECTED';
      request.processedAt = new Date().toISOString();
      request.comments = comments;
      console.log('Mock: Demande rejetée:', request);
    }
    return of(request!).pipe(delay(300));
  }

  deleteRequest(requestId: number): Observable<void> {
    this.requests = this.requests.filter(r => r.id !== requestId);
    console.log('Mock: Demande supprimée:', requestId);
    return of(void 0).pipe(delay(200));
  }

  private getClubName(clubId: number): string {
    const clubs: { [key: number]: string } = {
      1: 'ENACTUS',
      2: 'Club Tech',
      3: 'Club Sport',
      4: 'Club Art',
      5: 'Club Culture'
    };
    return clubs[clubId] || `Club ${clubId}`;
  }
}
