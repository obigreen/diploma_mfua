import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environments/environment';
import {HttpClient} from '@angular/common/http';
import {BoardAction} from '../../types/board-action.type';

@Injectable({
  providedIn: 'root'
})
export class BoardActionService {
  private baseUrl: string = `${environment.apiUrl}/board-actions`;

  // Сервисы
  private http: HttpClient = inject(HttpClient);

  getBoardActions(boardId: number) {
    return this.http.get<BoardAction[]>(`${this.baseUrl}/board/${boardId}`);
  }
}
