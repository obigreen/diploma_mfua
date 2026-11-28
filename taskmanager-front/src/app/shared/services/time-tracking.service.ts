import {inject, Injectable } from '@angular/core';
import {environment} from '../../../environments/environment';
import {TimeTracking, TotalTimeTracking} from '../../types/time-tracking.type';
import {HttpClient} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class TimeTrackingService {
  private baseUrl: string = `${environment.apiUrl}/time-tracking`;

  // Сервисы
  private http: HttpClient = inject(HttpClient);

  getAllTimeTrackings() {
    return this.http.get<TimeTracking[]>(`${this.baseUrl}`);
  }

  getTotalTimeByBoard(boardId: number) {
    return this.http.get<TotalTimeTracking[]>(`${this.baseUrl}/board/${boardId}/total-time`);
  }

  getUserTimeTracking(boardId: number) {
    return this.http.get<TimeTracking[]>(`${this.baseUrl}/board/${boardId}`);
  }

  getTotalTimeByUser(boardId: number) {
    return this.http.get<TotalTimeTracking[]>(`${this.baseUrl}/board/${boardId}/user-total-time`);
  }

  addTimeTracking(data: { boardId: number; boardCardId: number; totalTime: string; date: string }) {
    return this.http.post(`${this.baseUrl}`, data);
  }

  updateTimeTracking(id: number, totalTime: string, date: string) {
    return this.http.patch(`${this.baseUrl}/${id}`, { totalTime, date });
  }

  deleteTimeTracking(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }
}
