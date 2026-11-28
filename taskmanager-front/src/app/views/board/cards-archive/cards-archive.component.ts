import {Component, inject, OnInit} from '@angular/core';
import {ArchiveListComponent} from "../../../shared/components/archive-list/archive-list.component";
import {SectionHeaderComponent} from "../../../shared/components/section-header/section-header.component";
import {BreadcrumbItem} from '../../../types/breadcramb-item.type';
import {Card} from '../../../types/card.type';
import {ActivatedRoute, ParamMap} from '@angular/router';
import {BoardService} from '../../../shared/services/board.service';
import {Board} from '../../../types/board.type';
import {Store} from '@ngrx/store';
import {AsyncPipe} from '@angular/common';
import {Observable} from 'rxjs';
import {deleteCard, loadArchivedCards, restoreCard} from '../../../store/cards/cards.actions';
import {selectArchivedCards} from '../../../store/cards/cards.selectors';

@Component({
  selector: 'app-cards-archive',
  imports: [
    ArchiveListComponent,
    SectionHeaderComponent,
    AsyncPipe
  ],
  templateUrl: './cards-archive.component.html',
  styleUrl: './cards-archive.component.scss'
})
export class CardsArchiveComponent implements OnInit {
  // Заголовок и хлебные крошки
  title: string = 'Архив карточек';
  breadcrumbs: BreadcrumbItem[] = [];

  // Сервисы
  private store: Store = inject(Store);
  private route: ActivatedRoute = inject(ActivatedRoute);
  private boardService: BoardService = inject(BoardService);

  archivedCards$!: Observable<Card[]>;

  // Данные для архивных колонок
  boardId!: number;
  boardTitle: string = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap): void => {
      this.boardId = Number(params.get('id'));
      this.store.dispatch(loadArchivedCards({ boardId: this.boardId }));
      this.archivedCards$ = this.store.select(selectArchivedCards);

      this.boardService.boards$.subscribe((boards: Board[]): void => {
        const currentBoard: Board | undefined = boards.find(b => b.id === this.boardId);
        if (currentBoard) {
          this.boardTitle = currentBoard.title;

          this.breadcrumbs = [
            { label: 'Доски', url: '/boards' },
            { label: this.boardTitle, url: `/board/${this.boardId}` },
            { label: 'Архив карточек', url: `/board/${this.boardId}/cards-archive` }
          ];
        }
      });
    });
  }

  /**
   * Восстанавливает карточку из архива.
   *
   * Отправляет экшен restoreCard с указанным идентификатором карточки. После успешного восстановления карточка удаляется
   * из списка архивных карточек и появляется в основном списке карточек.
   *
   * @param id - Идентификатор восстанавливаемой карточки
   * @returns {void}
   */
  onRestoreCard(id: number): void {
    this.store.dispatch(restoreCard({ id }));
  }

  /**
   * Удаляет карточку навсегда.
   *
   * Отправляет экшен deleteCard с указанным идентификатором карточки. После успешного удаления карточка исчезает из
   * всех списков и удаляется из стора.
   *
   * @param id - Идентификатор удаляемой карточки
   * @returns {void}
   */
  onDeleteCard(id: number) {
    this.store.dispatch(deleteCard({ id }));
  }
}
