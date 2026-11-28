import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environments/environment';
import {HttpClient, HttpParams} from '@angular/common/http';
import {BehaviorSubject, Observable, tap} from 'rxjs';
import {Board} from '../../types/board.type';
import {DefaultResponse} from '../../types/default-response.type';
import {CreateBoard} from '../../types/create-board.type';
import {UpdateBoard} from '../../types/update-board.type';

@Injectable({
  providedIn: 'root'
})
export class BoardService {
  private baseUrl: string = `${environment.apiUrl}/boards`;
  private boardsStateSubject: BehaviorSubject<Board[]> = new BehaviorSubject<Board[]>([]);
  boards$: Observable<Board[]> = this.boardsStateSubject.asObservable();

  // Сервисы
  private http: HttpClient = inject(HttpClient);

  /**
   * Получает список досок с возможностью фильтрации.
   *
   * @param options - Объект с параметрами фильтрации:
   *  - onlyMy: если true — возвращаются только доски, где текущий пользователь является участником или владельцем
   *  - fromArchive: если true — возвращаются только архивные доски
   *
   * @returns Observable<Board[]>
   */
  getBoards(options: { onlyMy?: boolean; fromArchive?: boolean } = {}): Observable<Board[]> {
    let params: HttpParams = new HttpParams();

    if (options.onlyMy) {
      params = params.set('onlyMy', options.onlyMy.toString());
    }

    if (options.fromArchive) {
      params = params.set('fromArchive', options.fromArchive.toString());
    }

    return this.http.get<Board[]>(`${this.baseUrl}`, { params }).pipe(
      tap((boards: Board[]): void => {
        if (!options.fromArchive) {
          this.boardsStateSubject.next(boards);
        }
      })
    );
  }

  /**
   * Получает доску по её ID.
   *
   * @param boardId - ID запрашиваемой доски.
   * @returns 'Observable<Board | DefaultResponseType>'
   */
  getBoardById(boardId: number): Observable<Board | DefaultResponse> {
    return this.http.get<Board | DefaultResponse>(`${this.baseUrl}/${boardId}`);
  }

  /**
   * Создаёт новую доску.
   *
   * @param data - Объект с данными для создания доски.
   * @returns {Observable<Board | DefaultResponse>}
   */
  createBoard(data: CreateBoard): Observable<Board | DefaultResponse> {
    return this.http.post<Board | DefaultResponse>(this.baseUrl, data);
  }

  /**
   * Обновляет данный доски.
   *
   * @param id - идентификатор доски для обновления
   * @param data - Объект с данными для создания доски.
   * @returns {void}
   */
  updateBoard(id: number, data: UpdateBoard): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${id}`, data);
  }

  /**
   * Перемещает доску в архив.
   *
   * @param id - идентификатор доски для архивирования
   * @returns {Observable<Board | DefaultResponse>}
   */
  archiveBoard(id: number): Observable<Board | DefaultResponse> {
    return this.http.patch<Board | DefaultResponse>(`${this.baseUrl}/${id}/archive`, {});
  }

  /**
   * Восстанавливает доску из архива.
   *
   * @param id - идентификатор доски для восстановления
   * @returns 'Observable<Board | DefaultResponse>'
   */
  restoreBoard(id: number): Observable<Board | DefaultResponse> {
    return this.http.patch<Board | DefaultResponse>(`${this.baseUrl}/${id}/restore`, {});
  }

  /**
   * Удаляет доску навсегда.
   *
   * @param id - идентификатор доски для удаления
   * @returns {void | DefaultResponse}
   */
  deleteBoard(id: number): Observable<void | DefaultResponse> {
    return this.http.delete<void | DefaultResponse>(`${this.baseUrl}/${id}`);
  }
}
