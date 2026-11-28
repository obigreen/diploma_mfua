import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {SectionHeaderComponent} from "../../../shared/components/section-header/section-header.component";
import {ActivatedRoute, ParamMap, RouterLink} from '@angular/router';
import {BreadcrumbItem} from '../../../types/breadcramb-item.type';
import {Board} from '../../../types/board.type';
import {ColumnComponent} from '../../../shared/components/column/column.component';
import {ToastrService} from 'ngx-toastr';
import {InlineInputComponent} from '../../../shared/components/inline-input/inline-input.component';
import {BoardMember} from '../../../types/board-member.type';
import {BehaviorSubject, combineLatest, filter, map, Observable, Subject} from 'rxjs';
import {CardComment} from '../../../types/card-comment.type';
import {loadCards} from '../../../store/cards/cards.actions';
import {Store} from '@ngrx/store';
import {loadCardComments} from '../../../store/card-comments/card-comments.actions';
import {loadCardMembers} from '../../../store/card-members/card-members.actions';
import {createColumn, loadColumns} from '../../../store/columns/columns.actions';
import {selectColumnsByBoardId} from '../../../store/columns/columns.selectors';
import {Column} from '../../../types/column.type';
import {AsyncPipe} from '@angular/common';
import {CreateColumn} from '../../../types/create-column.type';
import {loadBoardById} from '../../../store/boards/boards.actions';
import {selectSelectedBoard} from '../../../store/boards/boards.selectors';
import {loadBoardMembers} from '../../../store/board-members/board-members.actions';
import {selectAllBoardMembers} from '../../../store/board-members/board-members.selectors';
import {HasRoleDirective} from '../../../shared/directives/has-role.directive';
import {FormsModule} from '@angular/forms';
import {selectAllCards} from '../../../store/cards/cards.selectors';
import {FilterByColumnPipe} from '../../../shared/pipes/filter-by-column.pipe';
import {
  loadTotalTimeByBoard,
  loadTotalTimeByUser,
  loadUserTimeTracking
} from '../../../store/time-tracking/time-tracking.actions';
import {loadBoardActions} from '../../../store/board-action/board-action.actions';
import {Title} from '@angular/platform-browser';


@Component({
  selector: 'app-board',
  imports: [
    SectionHeaderComponent,
    RouterLink,
    ColumnComponent,
    InlineInputComponent,
    AsyncPipe,
    HasRoleDirective,
    FormsModule,
    FilterByColumnPipe,
  ],
  templateUrl: './board.component.html',
  styleUrl: './board.component.scss',
})
export class BoardComponent implements OnInit, OnDestroy {
  // Заголовок и хлебные крошки
  title: string = '';
  breadcrumbs: BreadcrumbItem[] = [];

  // Данные для доски
  columns$!: Observable<Column[]>

  // Данные для доски
  selectedBoard$!: Observable<Board | null>;
  board!: Board;
  boardId!: number;
  boardMembers$!: Observable<BoardMember[]>;
  cardComments: CardComment[] = [];
  isCreatingColumn: boolean = false;
  isAdminActionsOpen: boolean = false;
  searchTerm = '';
  searchTerm$ = new BehaviorSubject<string>('');

  // Сервисы
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toastr: ToastrService = inject(ToastrService);
  private titleService: Title = inject(Title);
  private store: Store = inject(Store);
  private destroy$: Subject<void> = new Subject<void>();

  filteredCards$ = combineLatest([
    this.store.select(selectAllCards),
    this.searchTerm$
  ]).pipe(
    map(([cards, term]) => {
      if (!term) return cards;
      return cards.filter(card =>
        card.title.toLowerCase().includes(term) ||
        (card.description && card.description.toLowerCase().includes(term))
      );
    })
  );

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap): void => {
      this.boardId = Number(params.get('id'));

      this.store.dispatch(loadBoardById({ boardId: this.boardId }));
      this.store.dispatch(loadBoardMembers({ boardId: this.boardId }));
      this.store.dispatch(loadColumns({ boardId: this.boardId }));
      this.store.dispatch(loadCards({ boardId: this.boardId }));
      this.store.dispatch(loadCardComments({ boardId: this.boardId }));
      this.store.dispatch(loadCardMembers({ boardId: this.boardId }));
      this.store.dispatch(loadTotalTimeByBoard({ boardId: this.boardId }));
      this.store.dispatch(loadBoardActions({ boardId: this.boardId }));
      this.store.dispatch(loadUserTimeTracking({ boardId: this.boardId }));
      this.store.dispatch(loadTotalTimeByUser({ boardId: this.boardId }));

      this.selectedBoard$ = this.store.select(selectSelectedBoard);
      this.boardMembers$ = this.store.select(selectAllBoardMembers);
      this.columns$ = this.store.select(selectColumnsByBoardId(this.boardId));

      this.selectedBoard$.pipe(
        filter((board: Board | null): board is Board => !!board && !('errorsMessages' in board))
      ).subscribe({
        next: (board: Board): void => {
          this.breadcrumbs = [
            { label: 'Доски', url: '/boards' },
            { label: board.title, url: `/board/${board.id}` }
          ];
          this.titleService.setTitle(`${board.title} | TaskManager`);
        },
        error: () => {
          this.toastr.error('Ошибка при загрузке доски');
        }
      });
    });

    document.addEventListener('keydown', this.handleEscape, true);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    document.removeEventListener('keydown', this.handleEscape, true);
  }

  /**
   * Обрабатывает создание новой колонки.
   *
   * Проверяет валидность введённого названия, формирует объект данных и диспатчит экшен создания колонки через NgRx.
   * После отправки экшена отменяет режим создания колонки.
   *
   * @param {string} title Название новой колонки
   * @returns {void}
   */
  onCreateColumn(title: string): void {
    if (!title.trim()) return;

    const data: CreateColumn = { boardId: this.boardId, title };

    this.store.dispatch(createColumn({ data }));
    this.toggleColumnCreation();
  }

  toggleColumnCreation(): void {
    this.isCreatingColumn = !this.isCreatingColumn;
  }

  /**
   * Обработчик нажатия клавиши Escape.
   *
   * Если активен режим создания новой колонки, отменяет процесс создания при нажатии Escape.
   *
   * @param event Событие нажатия клавиши
   */
  handleEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;

    if (this.isCreatingColumn) {
      this.toggleColumnCreation();
    }
  };

  onSearch(term: string) {
    console.log('Поиск:', term);
    this.searchTerm = term;
    this.searchTerm$.next(term.trim().toLowerCase());
  }
}
