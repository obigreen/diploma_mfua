import {inject, Injectable } from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Router} from '@angular/router';
import {environment} from '../../../environments/environment';
import {BehaviorSubject, Observable} from 'rxjs';
import {Column} from '../../types/column.type';
import {CreateColumn} from '../../types/create-column.type';
import {DefaultResponse} from '../../types/default-response.type';
import {UpdateColumn} from '../../types/update-column.type';

@Injectable({
  providedIn: 'root'
})
export class ColumnService {
  private baseUrl: string = `${environment.apiUrl}/board-columns`;
  private columnsStateSubject: BehaviorSubject<Column[]> = new BehaviorSubject<Column[]>([]);
  columns$: Observable<Column[]> = this.columnsStateSubject.asObservable();

  // Сервисы
  http: HttpClient = inject(HttpClient);
  router: Router = inject(Router);

  /**
   * Получает текущий список колонок из локального состояния.
   */
  get currentColumns(): Column[] {
    return this.columnsStateSubject.getValue();
  }

  /**
   * Обновляет локальное состояние колонок.
   *
   * @param columns - обновлённый список колонок
   */
  updateColumns(columns: Column[]): void {
    this.columnsStateSubject.next(columns);
  }

  /**
   * Получает все колонки на доске.
   *
   * @param boardId - ID доски, для которой загружаются колонки.
   * @param fromArchive - Если 'true', возвращает только архивные колонки (по умолчанию 'false').
   * @returns {Observable<any>} - Массив колонок или данные об ошибке.
   */
  getColumnsByBoardId(boardId: number, fromArchive: boolean = false): Observable<Column[]> {
    const params: HttpParams = new HttpParams().set('fromArchive', fromArchive.toString());

    return this.http.get<Column[]>(`${this.baseUrl}/board/${boardId}`, { params });
  }

  /**
   * Создаёт новую колонку на доске.
   *
   * @param data - Данные для создания новой колонки.
   * @returns {Observable<Column | DefaultResponse>} - Созданная колонка или данные об ошибке.
   */
  createColumn(data: CreateColumn): Observable<Column | DefaultResponse> {
    return this.http.post<Column | DefaultResponse>(this.baseUrl, data);
  }

  /**
   * Обновляет данные существующей колонки.
   *
   * @param id - ID колонки, которую нужно обновить.
   * @param data - Данные для обновления.
   * @returns {void|Observable<DefaultResponse>} - Обновлённая колонка или данные об ошибке.
   */
  updateColumn(id: number, data: UpdateColumn): Observable<void | DefaultResponse> {
    return this.http.patch<void | DefaultResponse>(`${this.baseUrl}/${id}`, data);
  }

  /**
   * Архивирует колонку.
   *
   * @param id - ID колонки, которую нужно архивировать.
   * @returns {Observable<Column | DefaultResponse>} - Ответ сервера о статусе операции.
   */
  archiveColumn(id: number): Observable<Column | DefaultResponse> {
    return this.http.patch<Column | DefaultResponse>(`${this.baseUrl}/${id}/archive`, {});
  }

  /**
   * Восстанавливает колонку из архива.
   *
   * @param id - ID колонки, которую нужно восстановить.
   * @returns {Observable<Column | DefaultResponse>} - Восстановленная колонка или данные об ошибке.
   */
  restoreColumn(id: number): Observable<Column | DefaultResponse> {
    return this.http.patch<Column | DefaultResponse>(`${this.baseUrl}/${id}/restore`, {});
  }

  /**
   * Удаляет колонку навсегда.
   *
   * @param id - ID колонки, которую нужно удалить.
   * @returns {Observable<DefaultResponse>} - Ответ сервера о статусе операции.
   */
  deleteColumn(id: number): Observable<DefaultResponse> {
    return this.http.delete<DefaultResponse>(`${this.baseUrl}/${id}`, {});
  }
}
