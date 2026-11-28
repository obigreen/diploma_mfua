import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {Router} from '@angular/router';
import {Observable} from 'rxjs';
import {DefaultResponse} from '../../types/default-response.type';

@Injectable({
  providedIn: 'root'
})
export class InviteLinkService {
  private baseUrl: string = `${environment.apiUrl}/invite-links`;
  http: HttpClient = inject(HttpClient);
  router: Router = inject(Router);

  /**
   * Генерирует новую инвайт-ссылку для доски.
   *
   * Отправляет POST-запрос для создания уникального кода приглашения.
   *
   * @param boardId - ID доски, для которой генерируется инвайт-ссылка
   * @returns {Observable<inviteLink}
   */
  generateInviteLink(boardId: number): Observable<{inviteLink: string}> {
    return this.http.post<{inviteLink: string}>(`${this.baseUrl}/${boardId}`, {});
  }

  /**
   * Получает существующую инвайт-ссылку для указанной доски.
   *
   * @param boardId - ID доски
   * @returns {Observable<inviteLink|DefaultResponse>}
   */
  findInviteLink(boardId: number): Observable<{inviteLink: string} | DefaultResponse> {
    return this.http.get<{inviteLink: string} | DefaultResponse>(`${this.baseUrl}/${boardId}`, {});
  }

  /**
   * Подтверждает участие пользователя в доске по инвайт-коду.
   *
   * Отправляет POST-запрос с кодом приглашения и возвращает ID доски при успешном присоединении.
   *
   * @param inviteCode - строка приглашения
   * @returns {Observable<boardId|DefaultResponse>}
   */
  confirmInvitationToTheBoard(inviteCode: string): Observable<{boardId: number} | DefaultResponse> {
    return this.http.post<{boardId: number} | DefaultResponse>(`${this.baseUrl}/confirm-invitation`, {inviteCode});
  }

  /**
   * Удаляет инвайт-ссылку у конкретной доски.
   *
   * Отправляет DELETE-запрос для удаления существующего инвайт-кода.
   *
   * @param boardId - ID доски
   * @returns {Observable<void>}
   */
  deleteInviteLink(boardId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${boardId}`, {});
  }
}
