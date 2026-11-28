import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environments/environment';
import {BehaviorSubject, Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {CardComment} from '../../types/card-comment.type';
import {DefaultResponse} from '../../types/default-response.type';
import {CreateComment} from '../../types/create-comment.type';

@Injectable({
  providedIn: 'root'
})
export class CardCommentService {
  private baseUrl: string = `${environment.apiUrl}/board-card-comments`;
  private cardCommentsStateSubject: BehaviorSubject<CardComment[]> = new BehaviorSubject<CardComment[]>([]);
  cardComments$: Observable<CardComment[]> = this.cardCommentsStateSubject.asObservable();

  // Сервисы
  http: HttpClient = inject(HttpClient);
  router: Router = inject(Router);

  /**
   * Геттер для получения текущего состояния комментариев.
   *
   * Возвращает актуальное значение из реактивного потока cardCommentsStateSubject.
   * Используется для получения списка комментариев без подписки на Observable.
   *
   * @returns {CardComment[]}.
   */
  get currentCardComments(): CardComment[] {
    return this.cardCommentsStateSubject.getValue();
  }

  /**
   * Обновляет локальное состояние списка комментариев.
   * Передаёт новый массив комментариев в поток cardCommentsStateSubject для реактивного обновления подписчиков.
   *
   * @param cardComments Новый массив карточек.
   *
   * @returns {void}
   */
  updateCardComments(cardComments: CardComment[]): void {
    this.cardCommentsStateSubject.next(cardComments);
  }

  /**
   * Получает список всех комментариев для указанной доски.
   *
   * Отправляет GET-запрос к серверу для получения всех комментариев, относящихся к карточкам внутри доски.
   *
   * @param boardId ID доски
   * @returns {Observable<CardComment[]>} Список комментариев
   */
  getCardsCommentsByBoardId(boardId: number,): Observable<CardComment[]> {
    return this.http.get<CardComment[]>(`${this.baseUrl}/board/${boardId}`);
  }

  /**
   * Создаёт новый комментарий к карточке.
   *
   * Отправляет POST-запрос с текстом комментария и ID карточки.
   *
   * @param data Данные для создания комментария (CreateComment)
   * @returns {Observable<CardComment | DefaultResponse>} Созданный комментарий или объект ошибки
   */
  createCardComment(data: CreateComment): Observable<CardComment|DefaultResponse> {
    return this.http.post<CardComment|DefaultResponse>(this.baseUrl, data);
  }

  /**
   * Обновляет текст существующего комментария.
   *
   * Отправляет PATCH-запрос с новым текстом комментария.
   *
   * @param commentId ID комментария для обновления
   * @param text Новый текст комментария
   * @returns {Observable<void | DefaultResponse>} Результат обновления или объект ошибки
   */
  updateComment(commentId: number, text: string): Observable<void | DefaultResponse> {
    return this.http.patch<void | DefaultResponse>(`${this.baseUrl}/${commentId}`, { text });
  }

  /**
   * Удаляет комментарий.
   *
   * Отправляет DELETE-запрос для удаления комментария по его ID.
   *
   * @param commentId ID комментария для удаления
   * @returns {Observable<void | DefaultResponse>} Результат удаления или объект ошибки
   */
  deleteComment(commentId: number): Observable<void | DefaultResponse> {
    return this.http.delete<void | DefaultResponse>(`${this.baseUrl}/${commentId}`);
  }
}
