import { Injectable } from '@angular/core';
import {BehaviorSubject, Observable} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  // текущее имя активной темы (например, 'light-theme' или 'dark-theme')
  private currentTheme: string;
  // BehaviorSubject для отслеживания и оповещения об изменении темы
  private themeChange$: BehaviorSubject<string> = new BehaviorSubject<string>('');

  /**
   * Конструктор сервиса.
   * Загружает тему из localStorage (или использует тему по умолчанию), применяет её к <body> и уведомляет подписчиков.
   */
  constructor() {
    this.currentTheme = localStorage.getItem('theme') || 'light-theme';
    this.applyTheme();
    this.themeChange$.next(this.currentTheme);
  }

  /**
   * Переключает тему между светлой и тёмной.
   * Сохраняет новое значение в localStorage, применяет к <body> и уведомляет подписчиков.
   *
   * @returns {void}
   */
  toggleTheme(): void {
    this.currentTheme = this.currentTheme === 'light-theme' ? 'dark-theme' : 'light-theme';
    localStorage.setItem('theme', this.currentTheme);
    this.applyTheme();
    this.themeChange$.next(this.currentTheme);
  }

  /**
   * Применяет текущую тему к <body> документа, устанавливая класс.
   *
   * @returns {void}
   */
  private applyTheme(): void {
    document.body.className = this.currentTheme;
  }

  /**
   * Возвращает текущее имя активной темы.
   *
   * @returns {string} Текущая тема ('light-theme' или 'dark-theme')
   */
  getCurrentTheme(): string {
    return this.currentTheme;
  }

  /**
   * Предоставляет Observable для отслеживания изменений темы.
   *
   * @returns {Observable<string>} Поток изменений темы
   */
  getThemeChanges(): Observable<string> {
    return this.themeChange$.asObservable();
  }
}
