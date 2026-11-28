import {Component, inject, OnInit} from '@angular/core';
import {SidebarComponent} from './sidebar/sidebar.component';
import {HeaderComponent} from './header/header.component';
import {RouterOutlet} from '@angular/router';
import {ThemeService} from '../../shared/services/theme.service';
import {SidebarService} from '../../shared/services/sidebar.service';

@Component({
  standalone: true,
  selector: 'app-layout',
  imports: [
    SidebarComponent,
    HeaderComponent,
    RouterOutlet
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent implements OnInit {
  isSidebarOpen: boolean = true; // флаг состояния сайдбара (открыт/закрыт)

  // Сервисы
  private sidebarService: SidebarService = inject(SidebarService);

  ngOnInit() {
    // Подписываемся на изменения состояния сайдбара при инициализации компонента. Обновляем локальный флаг
    // isSidebarOpen для управления отображением.
    this.sidebarService.sidebarOpen$.subscribe((isOpen) => {
      this.isSidebarOpen = isOpen;
    });
  }
}
