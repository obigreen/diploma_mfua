import {inject, Injectable } from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';
import {Card} from '../../types/card.type';
import {environment} from '../../../environments/environment';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Router} from '@angular/router';
import {UpdateCard} from '../../types/update-card.type';
import {DefaultResponse} from '../../types/default-response.type';
import {CreateCard} from '../../types/create-card.type';

@Injectable({
  providedIn: 'root'
})
export class CardService {
  private baseUrl: string = `${environment.apiUrl}/board-cards`;
  private cardsStateSubject: BehaviorSubject<Card[]> = new BehaviorSubject<Card[]>([]);
  cards$: Observable<Card[]> = this.cardsStateSubject.asObservable();

  // Сервисы
  http: HttpClient = inject(HttpClient);
  router: Router = inject(Router);

  /**
   * Геттер для получения текущего состояния карточек.
   *
   * Возвращает актуальное значение из реактивного потока cardsStateSubject.
   * Используется для получения списка карточек без подписки на Observable.
   *
   * @returns {Card[]}.
   */
  get currentCards(): Card[] {
    return this.cardsStateSubject.getValue();
  }

  /**
   * Обновляет локальное состояние списка карточек.
   * Передаёт новый массив карточек в поток cardsStateSubject для реактивного обновления подписчиков.
   *
   * @param cards Новый массив карточек.
   *
   * @returns {void}
   */
  updateCards(cards: Card[]): void {
    this.cardsStateSubject.next(cards);
  }

  /**
   * Получает список карточек доски по её ID.
   * Может получать как активные карточки, так и карточки из архива.
   *
   * @param boardId ID доски.
   * @param fromArchive Флаг для загрузки карточек из архива (по умолчанию false).
   * @returns Observable с массивом карточек.
   *
   * @returns {void}
   */
  getBoardCardsByBoardId(boardId: number, fromArchive: boolean = false): Observable<Card[]> {
    const params: HttpParams = new HttpParams().set('fromArchive', fromArchive.toString());
    return this.http.get<Card[]>(`${this.baseUrl}/board/${boardId}`, { params });
  }

  /**
   * Создаёт новую карточку.
   * @param data Данные для создания карточки.
   *
   * @returns {Observable<Card|DefaultResponse>}
   */
  createCard(data: Partial<CreateCard>): Observable<Card|DefaultResponse> {
    return this.http.post<Card|DefaultResponse>(this.baseUrl, data);
  }

  /**
   * Обновляет карточку по её ID.
   * @param id ID карточки для обновления.
   * @param data Частичный объект UpdateCard, содержащий только изменённые поля.
   *
   * @returns {Observable<void|DefaultResponse>}
   */
  updateCard(id: number, data: Partial<UpdateCard>): Observable<void | DefaultResponse> {
    return this.http.patch<void | DefaultResponse>(`${this.baseUrl}/${id}`, data);
  }

  /**
   * Архивирует карточку по её ID.
   * @param boardCardId ID карточки для архивирования.
   *
   * @returns {Observable<Card|DefaultResponse>}
   */
  archiveCard(boardCardId: number): Observable<Card | DefaultResponse> {
    return this.http.patch<Card | DefaultResponse>(`${this.baseUrl}/${boardCardId}/archive`, {});
  }

  /**
   * Восстанавливает карточку из архива по её ID.
   * @param boardCardId ID карточки для восстановления.
   *
   * @returns {Observable<Card|DefaultResponse>}
   */
  restoreCard(boardCardId: number): Observable<Card | DefaultResponse> {
    return this.http.patch<Card | DefaultResponse>(`${this.baseUrl}/${boardCardId}/restore`, {});
  }

  /**
   * Удаляет карточку по её ID.
   * @param boardCardId ID карточки для удаления.
   *
   * @returns {Observable<void|DefaultResponse>}
   */
  deleteCard(boardCardId: number): Observable<void | DefaultResponse> {
    return this.http.delete<void | DefaultResponse>(`${this.baseUrl}/${boardCardId}`);
  }
}
