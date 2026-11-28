import {Component, Input} from '@angular/core';
import {NgClass, NgStyle} from '@angular/common';

@Component({
  selector: 'app-user-avatar',
  imports: [
    NgStyle,
  ],
  templateUrl: './user-avatar.component.html',
  styleUrl: './user-avatar.component.scss'
})
export class UserAvatarComponent {
  @Input() fullName!: string;
  @Input() extraClass: string = '';

  /**
   * Получает инициалы пользователя на основе полного имени.
   *
   * Разделяет имя по пробелу и возвращает первые буквы первых двух слов.
   * Если имя состоит из одного слова, возвращается первая буква этого слова.
   *
   * @returns {string} Инициалы пользователя в верхнем регистре
   */
  getInitials(): string {
    const parts: string[] = this.fullName.trim().split(' ');

    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }

    return parts[0].charAt(0).toUpperCase() + parts[1].charAt(0).toUpperCase();
  }

  /**
   * Возвращает градиент фона для аватара на основе строки (обычно полного имени).
   *
   * Вычисляет хэш строки и выбирает градиент из массива avatarGradients,
   * чтобы обеспечить стабильный, но уникальный цвет для каждого пользователя.
   *
   * @param input Строка для генерации цвета (например, полное имя пользователя)
   * @returns {string} CSS-градиент фона
   */
  getBackgroundColor(input: string): string {
    let hash = 0;

    for (let i = 0; i < input.length; i++) {
      hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % this.avatarGradients.length;
    return this.avatarGradients[index];
  }

  /**
   * Набор предопределённых CSS-градиентов для фона аватаров пользователей.
   *
   * Используется для назначения уникальных, но постоянных цветов пользователям
   * на основе их имени или другой строки.
   */
  readonly avatarGradients: string[] = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f7971e 0%, #ffd200 100%)',
    'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
    'linear-gradient(135deg, #ff0844 0%, #ffb199 100%)',
    'linear-gradient(135deg, #42e695 0%, #3bb2b8 100%)',
    'linear-gradient(135deg, #f857a6 0%, #ff5858 100%)',
    'linear-gradient(135deg, #00c6ff 0%, #0072ff 100%)',
    'linear-gradient(135deg, #fceabb 0%, #f8b500 100%)',
    'linear-gradient(135deg, #96fbc4 0%, #f9f586 100%)',
    'linear-gradient(135deg, #f6d365 0%, #fda085 100%)'
  ];
}
