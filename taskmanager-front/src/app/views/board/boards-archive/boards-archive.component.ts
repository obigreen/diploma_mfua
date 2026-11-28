import {Component, inject, OnInit} from '@angular/core';
import {SectionHeaderComponent} from '../../../shared/components/section-header/section-header.component';
import {ArchiveListComponent} from '../../../shared/components/archive-list/archive-list.component';
import {Board} from '../../../types/board.type';
import {BreadcrumbItem} from '../../../types/breadcramb-item.type';
import {Observable} from 'rxjs';
import {Store} from '@ngrx/store';
import {deleteBoard, loadArchivedBoards, restoreBoard} from '../../../store/boards/boards.actions';
import {selectArchivedBoards} from '../../../store/boards/boards.selectors';
import {AsyncPipe} from '@angular/common';

@Component({
  selector: 'app-boards-archive',
  imports: [
    SectionHeaderComponent,
    ArchiveListComponent,
    AsyncPipe
  ],
  templateUrl: './boards-archive.component.html',
  styleUrl: './boards-archive.component.scss'
})
export class BoardsArchiveComponent implements OnInit {
  // Заголовок и хлебные крошки
  title: string = 'Архив досок';
  breadcrumbs: BreadcrumbItem[] = [
    { label: 'Доски', url: '/boards' },
    { label: 'Архив досок', url: '/boards/archive' }
  ];

  archivedBoards$!: Observable<Board[]>;
  private store: Store = inject(Store);

  ngOnInit(): void {
    this.store.dispatch(loadArchivedBoards());
    this.archivedBoards$ = this.store.select(selectArchivedBoards);
  }

  /**
   * Инициирует восстановление архивированной доски по её идентификатору.
   * Отправляет экшен restoreBoard в хранилище NgRx.
   *
   * @param id - Идентификатор доски для восстановления
   * @returns {void}
   */
  onRestoreBoard(id: number): void {
    this.store.dispatch(restoreBoard({ id }));
  }

  /**
   * Инициирует безвозвратное удаление доски по её идентификатору.
   * Отправляет экшен deleteBoard в хранилище NgRx.
   *
   * @param id - Идентификатор доски для удаления
   * @returns {void}
   */
  onDeleteBoard(id: number): void {
    this.store.dispatch(deleteBoard({ id }));
  }
}
