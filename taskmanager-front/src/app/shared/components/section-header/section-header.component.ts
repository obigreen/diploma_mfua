import {Component, inject, Input} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {BreadcrumbItem} from '../../../types/breadcramb-item.type';

@Component({
  selector: 'app-section-header',
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './section-header.component.html',
  styleUrl: './section-header.component.scss'
})
export class SectionHeaderComponent {
  @Input() title: string = ''; // Заголовок секции
  @Input() breadcrumbs: BreadcrumbItem[] = []; // Массив хлебных крошек

  // Сервисы
  private router: Router = inject(Router);

  /**
   * Проверяет, соответствует ли переданный URL текущему маршруту. Используется для подсветки активной хлебной крошки.
   *
   * @param url - путь, с которым сравнивается текущий маршрут
   * @returns {boolean}
   */
  isActive(url: string): boolean {
    return this.router.url === url;
  }
}
