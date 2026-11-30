import {Component, inject, OnInit} from '@angular/core';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {ThemeService} from '../../../shared/services/theme.service';
import {SidebarService} from '../../../shared/services/sidebar.service';
import {Board} from '../../../types/board.type';
import {filter, Observable, take} from 'rxjs';
import {Store} from '@ngrx/store';
import {loadBoards} from '../../../store/boards/boards.actions';
import {selectAllBoards} from '../../../store/boards/boards.selectors';
import {AsyncPipe} from '@angular/common';
import {selectIsLoggedIn} from '../../../store/auth/auth.selectors';
import {HasRoleDirective} from '../../../shared/directives/has-role.directive';
import {environment} from '../../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-sidebar',
  imports: [
    RouterLinkActive,
    RouterLink,
    AsyncPipe,
    HasRoleDirective
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
  logoSrc: string = ''; // путь к логотипу для сайдбара
  isSidebarOpen: boolean = true; // флаг состояния сайдбара (открыт/закрыт)
  boards$!: Observable<Board[]>;

  // Сервисы
  private themeService: ThemeService = inject(ThemeService);
  private sidebarService: SidebarService = inject(SidebarService);

  private store: Store = inject(Store);

  ngOnInit(): void {
    this.store.select(selectIsLoggedIn).pipe(
      filter(isLoggedIn => isLoggedIn),
      take(1)
    ).subscribe(() => {
      this.store.dispatch(loadBoards());
    });
    this.boards$ = this.store.select(selectAllBoards);

    // Устанавливаем логотип в соответствии с текущей темой при инициализации
    this.updateLogo(this.themeService.getCurrentTheme());

    // Подписываемся на изменения темы — при смене темы обновляем логотип
    this.themeService.getThemeChanges().subscribe(theme => {
      this.updateLogo(theme);
    });

    // Подписываемся на состояние сайдбара — обновляем флаг для отображения иконки
    this.sidebarService.sidebarOpen$.subscribe((isOpen) => {
      this.isSidebarOpen = isOpen;
    });

    // Проверяем ширину экрана и выставляем нужное состояние сайдбара
    this.checkScreenWidth();

    // Добавляем обработчик на ресайз окна — при изменении размера повторно проверяем ширину
    window.addEventListener('resize', () => {
      this.checkScreenWidth();
    });
  }

  /**
   * Обновляет путь к логотипу в зависимости от текущей темы.
   *
   * @param {string} theme - Тема (например, 'dark-theme' или 'light-theme')
   * @returns {void}
   */
  updateLogo(theme: string): void {
    const logoFile = theme === 'dark-theme' ? 'logo-dark.svg' : 'logo-light.svg';
    this.logoSrc = environment.demoMode ? `assets/images/${logoFile}` : `/assets/images/${logoFile}`;
  }

  /**
   * Переключает состояние сайдбара (открыт/закрыт).
   *
   * @returns {void}
   */
  toggleSidebar(): void {
    this.sidebarService.toggleSidebar();
  }

  /**
   * Проверяет ширину экрана и устанавливает состояние сайдбара: закрыт при ширине ≤ 768px, открыт — при большей.
   *
   * @returns {void}
   */
  checkScreenWidth(): void {
    const shouldBeOpen: boolean = window.innerWidth > 1024;
    this.sidebarService.setSidebarState(shouldBeOpen);
  }
}
