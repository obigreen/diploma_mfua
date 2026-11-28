import {Component, inject, OnInit} from '@angular/core';
import {SectionHeaderComponent} from '../../../shared/components/section-header/section-header.component';
import { BreadcrumbItem } from '../../../types/breadcramb-item.type';
import {Column} from '../../../types/column.type';
import {ActivatedRoute, ParamMap} from '@angular/router';
import {BoardService} from '../../../shared/services/board.service';
import {Board} from '../../../types/board.type';
import {ArchiveListComponent} from '../../../shared/components/archive-list/archive-list.component';
import {Store} from '@ngrx/store';
import {Observable} from 'rxjs';
import {deleteColumn, loadArchivedColumns, restoreColumn} from '../../../store/columns/columns.actions';
import {AsyncPipe} from '@angular/common';
import {selectArchivedColumns} from '../../../store/columns/columns.selectors';

@Component({
  selector: 'app-columns-archive',
  imports: [
    SectionHeaderComponent,
    ArchiveListComponent,
    AsyncPipe
  ],
  templateUrl: './columns-archive.component.html',
  styleUrl: './columns-archive.component.scss'
})
export class ColumnsArchiveComponent implements OnInit {
  // Заголовок и хлебные крошки
  title: string = 'Архив колонок';
  breadcrumbs: BreadcrumbItem[] = [];

  // Данные для архивных колонок
  boardId!: number;
  boardTitle: string = '';
  archivedColumns$!: Observable<Column[]>;

  // Сервисы
  private store: Store = inject(Store);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private boardService: BoardService = inject(BoardService);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap): void => {
      this.boardId = Number(params.get('id'));

      this.store.dispatch(loadArchivedColumns({ boardId: this.boardId }));
      this.archivedColumns$ = this.store.select(selectArchivedColumns);

      this.boardService.boards$.subscribe((boards: Board[]): void => {
        const currentBoard: Board | undefined = boards.find(b => b.id === this.boardId);
        if (currentBoard) {
          this.boardTitle = currentBoard.title;

          this.breadcrumbs = [
            { label: 'Доски', url: '/boards' },
            { label: this.boardTitle, url: `/board/${this.boardId}` },
            { label: 'Архив колонок', url: `/board/${this.boardId}/columns-archive` }
          ];
        }
      });
    });
  }

  /**
   * Восстанавливает архивированную колонку по её идентификатору.
   *
   * Отправляет запрос на сервер для восстановления колонки.
   * При успешном ответе:
   * - удаляет восстановленную колонку из локального списка архивных (archivedColumns)
   * - отображает уведомление об успешном восстановлении
   *
   * В случае ошибки или если ответ не содержит колонку — показывает сообщение об ошибке.
   *
   * @param columnId - идентификатор колонки, которую необходимо восстановить
   * @returns {Board | DefaultResponse}
   */
  onRestoreColumn(columnId: number): void {
    this.store.dispatch(restoreColumn({ columnId }));
  }

  /**
   * Безвозвратно удаляет колонку по её идентификатору.
   *
   * @param columnId - идентификатор колонки, которую необходимо удалить навсегда
   * @returns {void}
   */
  onDeleteColumn(columnId: number): void {
    this.store.dispatch(deleteColumn({ columnId }));
  }
}
