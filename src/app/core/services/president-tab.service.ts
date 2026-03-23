import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/** Tab IDs for the president dashboard. Used by sidebar to switch tabs without routing. */
export type PresidentTabId = 'overview' | 'members' | 'events' | 'board' | 'requests';

@Injectable({ providedIn: 'root' })
export class PresidentTabService {
  private readonly tabSubject = new BehaviorSubject<PresidentTabId | null>(null);
  readonly tab$ = this.tabSubject.asObservable();

  setTab(tab: PresidentTabId): void {
    this.tabSubject.next(tab);
  }

  get currentTab(): PresidentTabId | null {
    return this.tabSubject.value;
  }
}
