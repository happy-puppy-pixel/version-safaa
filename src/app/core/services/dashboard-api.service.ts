/**
 * Dashboard API Service
 * Aggregates data for role dashboards with mock fallback when backend is unavailable.
 * Base URL: environment.apiUrl (e.g. /api proxied to http://localhost:8081)
 */

import { Injectable, inject } from '@angular/core';
import { Observable, of, catchError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClubService, ClubResponse } from './club.service';
import { EventService, EventResponse, EventRegistrationResponse } from './event.service';
import { UserService, UserResponse } from './user.service';
import { MembershipService, MembershipResponse } from './membership.service';
import { ExecutiveBoardService, BoardPositionResponse } from './executive-board.service';

export interface PresidentDashboardData {
  club: ClubResponse | null;
  totalMembers: number;
  upcomingEventsCount: number;
  pendingRequestsCount: number;
  recentMembers: MembershipResponse[];
  upcomingEvents: EventResponse[];
}

export interface StudentDashboardData {
  myClubs: ClubResponse[];
  allClubs: ClubResponse[];
  myRegistrations: { eventId: number; eventTitle: string; startDate: string; clubName: string }[];
}

export interface HRDashboardData {
  pendingRequests: unknown[];
  students: UserResponse[];
  membershipStats: { total: number; active: number; pending: number };
}

export interface AdminDashboardData {
  clubs: ClubResponse[];
  users: UserResponse[];
  totalEvents: number;
  totalMembers: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardApiService {
  private readonly clubService = inject(ClubService);
  private readonly eventService = inject(EventService);
  private readonly userService = inject(UserService);
  private readonly membershipService = inject(MembershipService);
  private readonly boardService = inject(ExecutiveBoardService);

  get apiBaseUrl(): string {
    return environment.apiUrl;
  }

  getClubs(): Observable<ClubResponse[]> {
    return this.clubService.getAll().pipe(
      catchError(() => of(this.mockClubs()))
    );
  }

  getClubById(id: number): Observable<ClubResponse> {
    return this.clubService.getById(id).pipe(
      catchError(() => of(this.mockClub(id)))
    );
  }

  getEventsByClub(clubId: number): Observable<EventResponse[]> {
    return this.eventService.getByClub(clubId).pipe(
      catchError(() => of(this.mockEvents(clubId)))
    );
  }

  getMembersByClub(clubId: number): Observable<MembershipResponse[]> {
    return this.membershipService.getByClub(clubId).pipe(
      catchError(() => of(this.mockMembers(clubId)))
    );
  }

  getPendingByClub(clubId: number): Observable<MembershipResponse[]> {
    return this.membershipService.getPendingByClub(clubId).pipe(
      catchError(() => of([]))
    );
  }

  getBoardByStudent(userId: number): Observable<BoardPositionResponse[]> {
    return this.boardService.getByStudent(userId).pipe(
      catchError(() => of([]))
    );
  }

  getBoardByClub(clubId: number): Observable<BoardPositionResponse[]> {
    return this.boardService.getByClub(clubId).pipe(
      catchError(() => of([]))
    );
  }

  getAllUsers(): Observable<UserResponse[]> {
    return this.userService.getAllUsers().pipe(
      catchError(() => of(this.mockUsers()))
    );
  }

  getAllMembers(): Observable<MembershipResponse[]> {
    return this.membershipService.getAll().pipe(
      catchError(() => of(this.mockAllMembers()))
    );
  }

  getMyMemberships(): Observable<MembershipResponse[]> {
    return this.membershipService.getMy().pipe(
      catchError(() => of([]))
    );
  }

  getMyRegistrations(): Observable<EventRegistrationResponse[]> {
    return this.eventService.getMyRegistrations().pipe(
      catchError(() => of([]))
    );
  }

  getAllEvents(page = 0, size = 100): Observable<{ content: EventResponse[] }> {
    return this.eventService.getAll(page, size).pipe(
      catchError(() => of({ content: this.mockEvents(0) }))
    );
  }

  // ---------- Mock data fallbacks ----------

  private mockClub(id: number): ClubResponse {
    return {
      id,
      name: 'Club Démo',
      description: 'Description du club.',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      validatedAt: new Date().toISOString(),
      boardMembers: [],
      memberCount: 12,
      logoUrl: undefined
    };
  }

  private mockClubs(): ClubResponse[] {
    return [
      { id: 1, name: 'WebEST', description: 'Club développement web', status: 'ACTIVE', createdAt: '', validatedAt: null, boardMembers: [], memberCount: 25 },
      { id: 2, name: 'ENACTUS', description: 'Entrepreneuriat social', status: 'ACTIVE', createdAt: '', validatedAt: null, boardMembers: [], memberCount: 30 },
      { id: 3, name: 'FEYSA', description: 'Formation et compétences', status: 'ACTIVE', createdAt: '', validatedAt: null, boardMembers: [], memberCount: 20 }
    ];
  }

  private mockEvents(clubId: number): EventResponse[] {
    const now = new Date();
    const next = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return [
      {
        id: 1,
        clubId,
        clubName: 'Club',
        title: 'Événement à venir',
        description: 'Description',
        type: 'WORKSHOP',
        startDate: next.toISOString(),
        endDate: next.toISOString(),
        memberPrice: 0,
        nonMemberPrice: 0,
        maxParticipants: 50,
        location: 'ESTN',
        currentParticipants: 0,
        member: false
      }
    ];
  }

  private mockMembers(clubId: number): MembershipResponse[] {
    return [
      { id: 1, studentId: 1, studentFirstName: 'Ahmed', studentLastName: 'Benali', studentEmail: 'ahmed@estn.ma', clubId, clubName: 'Club', status: 'ACTIVE', startDate: new Date().toISOString(), endDate: null },
      { id: 2, studentId: 2, studentFirstName: 'Sara', studentLastName: 'El Amrani', studentEmail: 'sara@estn.ma', clubId, clubName: 'Club', status: 'ACTIVE', startDate: new Date().toISOString(), endDate: null }
    ];
  }

  private mockAllMembers(): MembershipResponse[] {
    return [
      { id: 1, studentId: 1, studentFirstName: 'Ahmed', studentLastName: 'Benali', studentEmail: 'ahmed@estn.ma', clubId: 1, clubName: 'WebEST', status: 'ACTIVE', startDate: new Date().toISOString(), endDate: null },
      { id: 2, studentId: 2, studentFirstName: 'Sara', studentLastName: 'El Amrani', studentEmail: 'sara@estn.ma', clubId: 1, clubName: 'WebEST', status: 'ACTIVE', startDate: new Date().toISOString(), endDate: null }
    ];
  }

  private mockUsers(): UserResponse[] {
    return [
      { id: 1, firstName: 'Ahmed', lastName: 'Benali', email: 'ahmed@estn.ma', studentId: 'E001', enabled: true },
      { id: 2, firstName: 'Sara', lastName: 'El Amrani', email: 'sara@estn.ma', studentId: 'E002', enabled: true }
    ];
  }
}
