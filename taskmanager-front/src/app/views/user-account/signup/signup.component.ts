import {Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {ThemeService} from '../../../shared/services/theme.service';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-signup',
  imports: [
    RouterLink,
    NgClass
  ],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.scss'
})
export class SignupComponent {
  showPassword = false;

  private themeService: ThemeService = inject(ThemeService);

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
}
