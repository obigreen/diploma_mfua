import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environments/environment';
import {BehaviorSubject, Observable} from 'rxjs';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {CreateCardMember} from '../../types/create-card-member.type';
import {CardMember} from '../../types/card-member.type';

@Injectable({
  providedIn: 'root'
})
export class CardMemberService {
  private baseUrl: string = `${environment.apiUrl}/board-card-members`;
  private cardMembersStateSubject: BehaviorSubject<CardMember[]> = new BehaviorSubject<CardMember[]>([]);
  cardMembers$: Observable<CardMember[]> = this.cardMembersStateSubject.asObservable();

  // Сервисы
  http: HttpClient = inject(HttpClient);
  router: Router = inject(Router);

  /**
   * Геттер для получения текущего состояния участников карточек.
   * Возвращает актуальный массив участников (CardMember[]) из реактивного потока cardMembersStateSubject.
   * Позволяет получить данные без подписки на Observable.
   *
   * @returns {CardMember[]}
   */
  get currentCardMembers(): CardMember[] {
    return this.cardMembersStateSubject.getValue();
  }

  /**
   * Обновляет локальное состояние участников карточек.
   * Передаёт новый массив участников в поток cardMembersStateSubject, чтобы реактивно обновить все подписанные компоненты.
   *
   * @param cardMembers Новый массив участников карточек.
   * @returns {void}
   */
  updateCardMembers(cardMembers: CardMember[]): void {
    this.cardMembersStateSubject.next(cardMembers);
  }

  /**
   * Получает всех участников карточек по ID доски.
   *
   * @param boardId ID доски.
   * @returns {Observable<CardMember[]>}
   */
  getAllCardMembersByBoardId(boardId: number): Observable<CardMember[]> {
    return this.http.get<CardMember[]>(`${this.baseUrl}/${boardId}`);
  }

  /**
   * Добавляет пользователя в карточку.
   *
   * @param data Объект с данными для добавления участника (CreateCardMember).
   * @returns {Observable<CardMember>}
   */
  addMemberToCard(data: CreateCardMember): Observable<CardMember> {
    return this.http.post<CardMember>(this.baseUrl, data);
  }

  /**
   * Удаляет пользователя из карточки.
   *
   * @param cardId ID карточки.
   * @param memberId ID участника, которого нужно удалить.
   * @returns {Observable<void>}
   */
  removeMemberFromCard(cardId: number, memberId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/board-card/${cardId}/user/${memberId}`);
  }
}
