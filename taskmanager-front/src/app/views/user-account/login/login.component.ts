import {Component, inject} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {ThemeService} from '../../../shared/services/theme.service';
import {NgClass} from '@angular/common';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {AuthService} from '../../../core/auth/auth.service';
import {ToastrService} from 'ngx-toastr';
import {Store} from '@ngrx/store';
import {login} from '../../../store/auth/auth.actions';

@Component({
  selector: 'app-login',
  imports: [
    NgClass,
    ReactiveFormsModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  showPassword: boolean = false;
  router: Router = inject(Router);

  // Сервисы
  private store: Store = inject(Store);
  private fb: FormBuilder = inject(FormBuilder);
  private themeService: ThemeService = inject(ThemeService);

  loginForm = this.fb.group({
    usernameOrEmail: [''],
    password: ['', [Validators.required]],
  })

  /**
   * Переключает тему между светлой и тёмной. Делегирует логику сервису ThemeService.
   *
   * @returns {void}
   */
  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onLogin(): void {
    if (this.loginForm.valid && this.loginForm.value.usernameOrEmail && this.loginForm.value.password) {
      const { usernameOrEmail, password } = this.loginForm.value;
      this.store.dispatch(login({ usernameOrEmail, password }));
    }
  }
}
