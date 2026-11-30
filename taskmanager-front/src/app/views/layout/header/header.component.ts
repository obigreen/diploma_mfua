import {Component, inject, OnInit} from '@angular/core';
import {ThemeService} from '../../../shared/services/theme.service';
import {AuthService} from '../../../core/auth/auth.service';
import {Router} from '@angular/router';
import {UserAvatarComponent} from '../../../shared/components/user-avatar/user-avatar.component';
import {UserInfo} from '../../../types/user-info.type';
import {Store} from '@ngrx/store';
import {selectIsLoggedIn, selectUser} from '../../../store/auth/auth.selectors';
import {Observable, take} from 'rxjs';
import {AsyncPipe} from '@angular/common';
import {logout} from '../../../store/auth/auth.actions';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {updateUser} from '../../../store/users/user.actions';
import {UpdateUser} from '../../../types/update-user.type';
import {ToastrService} from 'ngx-toastr';
import {environment} from '../../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-header',
  imports: [
    UserAvatarComponent,
    AsyncPipe,
    ReactiveFormsModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent implements OnInit {
  readonly environment = environment;
  userForm!: FormGroup;
  originalUserData!: any;
  menuOpen: boolean = false;
  isProfileModalOpen: boolean = false;
  currentUser$!: Observable<UserInfo | null>;
  isLoggedIn$!: Observable<boolean>

  // Сервисы
  themeService: ThemeService = inject(ThemeService);
  authService: AuthService = inject(AuthService);
  router: Router = inject(Router);
  private fb: FormBuilder = inject(FormBuilder);
  private toastr: ToastrService = inject(ToastrService);

  private store: Store = inject(Store);
  ngOnInit() {
    this.currentUser$ = this.store.select(selectUser);
    this.isLoggedIn$ = this.store.select(selectIsLoggedIn);

    this.currentUser$.pipe(take(1)).subscribe(user => {
      const [firstName, lastName] = (user as UserInfo).fullName.split(' ');
      this.originalUserData = {
        firstName,
        lastName,
        username: user?.username,
      };

      this.userForm = this.fb.group({
        firstName: [firstName, Validators.required],
        lastName: [lastName, Validators.required],
        username: [user?.username, Validators.required],
        email: [{ value: user?.email, disabled: true }]
      });
    });
  }

  openProfileModal(): void {
    this.isProfileModalOpen = true;
  }

  closeProfileModal(): void {
    this.isProfileModalOpen = false;
  }

  onSubmitProfile(id: number): void {
    if (this.userForm.valid) {
      const formValue = this.userForm.getRawValue();

      const updatedData: Partial<UpdateUser> = {};

      Object.entries(this.originalUserData).forEach(([key, originalValue]) => {
        const currentValue = formValue[key as keyof UpdateUser];
        if (currentValue?.trim() !== originalValue) {
          updatedData[key as keyof UpdateUser] = currentValue.trim();
        }
      });

      if (Object.keys(updatedData).length === 0) {
        this.toastr.info('Нет изменений для сохранения');
        return;
      }

      this.store.dispatch(updateUser({ id, data: updatedData }));
    }
  }

  /**
   * Переключает тему между светлой и тёмной. Делегирует логику сервису ThemeService.
   *
   * @returns {void}
   */
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  /**
   * Переключает состояние меню (открыть/закрыть).
   * Меняет флаг menuOpen на противоположный.
   *
   * @returns {void}
   */
  toggleMenu(): void {
    if (environment.demoMode) return;
    this.menuOpen = !this.menuOpen;
  }

  /**
   * Закрывает меню с небольшой задержкой.
   *
   * Задержка позволяет корректно обработать клик по элементу меню перед его закрытием.
   *
   * @returns {void}
   */
  closeMenu(): void {
    // Маленькая задержка, чтобы пункт успел сработать до закрытия
    setTimeout(() => {
      this.menuOpen = false;
    }, 150);
  }

  /**
   * Выполняет выход пользователя из системы.
   *
   * Отправляет запрос на сервер для завершения сессии.
   * При успешном или неуспешном выходе очищает токены и перенаправляет на страницу логина.
   *
   * @returns {void}
   */
  onLogout() {
    this.store.dispatch(logout());
  }

  /**
   * Очищает данные авторизации при выходе пользователя.
   * Удаляет accessToken и refreshToken, перенаправляет пользователя на страницу входа.
   *
   * @private
   * @returns {void}
   */
  private handleLogout(): void {
    this.authService.removeAccessTokenAndCookie(); // Очищаем токен и куки
    this.router.navigate(['/login']); // Перенаправляем на страницу входа
  }
}
