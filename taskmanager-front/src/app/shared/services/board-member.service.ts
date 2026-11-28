import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {environment} from '../../../environments/environment';
import {BehaviorSubject, Observable} from 'rxjs';
import {DefaultResponse} from '../../types/default-response.type';
import {BoardMember} from '../../types/board-member.type';

@Injectable({
  providedIn: 'root'
})
export class BoardMemberService {
  private baseUrl: string = `${environment.apiUrl}/board-members`;
  private boardMembersStateSubject: BehaviorSubject<BoardMember[]> = new BehaviorSubject<BoardMember[]>([]);
  boardMembers$: Observable<BoardMember[]> = this.boardMembersStateSubject.asObservable();

  // Сервисы
  http: HttpClient = inject(HttpClient);
  router: Router = inject(Router);

  get currentBoardMembers(): BoardMember[] {
    return this.boardMembersStateSubject.getValue();
  }

  updateBoardMembers(boardMembers: BoardMember[]): void {
    this.boardMembersStateSubject.next(boardMembers);
  }

  /**
   * Получает всех участников доски по её идентификатору.
   *
   * Отправляет GET-запрос на сервер для получения массива пользователей, присоединённых к указанной доске.
   *
   * @param boardId - идентификатор доски
   * @returns Observable<BoardMember[]> - список участников доски
   */
  getAllBoardMembers(boardId: number): Observable<BoardMember[]> {
    return this.http.get<BoardMember[]>(`${this.baseUrl}/board/${boardId}`);
  }

  /**
   * Удаляет участника с доски.
   *
   * Отправляет DELETE-запрос по идентификатору доски и пользователя. Может вернуть пустой ответ или объект с ошибками.
   *
   * @param boardId - идентификатор доски
   * @param userId - идентификатор пользователя
   * @returns Observable<void | DefaultResponse> - результат удаления
   */
  deleteBoardMemberById(boardId: number, userId: number): Observable<void | DefaultResponse> {
    return this.http.delete<void | DefaultResponse>(`${this.baseUrl}/board/${boardId}/user/${userId}`);
  }
}
