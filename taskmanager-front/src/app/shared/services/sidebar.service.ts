import { Injectable } from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  // Приватный BehaviorSubject, хранящий текущее состояние сайдбара (true = открыт)
  private sidebarOpen: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(true);
  // Публичный Observable для подписки на изменения состояния сайдбара
  sidebarOpen$: Observable<boolean> = this.sidebarOpen.asObservable();

  /**
   * Переключает состояние сайдбара на противоположное.
   *
   * @returns {void}
   */
  toggleSidebar(): void {
    this.sidebarOpen.next(!this.sidebarOpen.value);
  }

  /**
   * Устанавливает состояние сайдбара вручную.
   *
   * @param {boolean} isOpen - Новое состояние (true — открыть, false — закрыть)
   * @returns {void}
   */
  setSidebarState(isOpen: boolean): void {
    this.sidebarOpen.next(isOpen);
  }
}
