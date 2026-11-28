import {Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {Column} from '../../../types/column.type';
import {FormsModule} from '@angular/forms';
import {InlineInputComponent} from '../inline-input/inline-input.component';
import {Card} from '../../../types/card.type';
import {CardComponent} from '../card/card.component';
import {Store} from '@ngrx/store';
import {map, Observable} from 'rxjs';
import {selectAllCards} from '../../../store/cards/cards.selectors';
import {AsyncPipe} from '@angular/common';
import {CreateCard} from '../../../types/create-card.type';
import {createCard} from '../../../store/cards/cards.actions';
import {archiveColumn, updateColumn} from '../../../store/columns/columns.actions';
import {HasRoleDirective} from "../../directives/has-role.directive";

@Component({
  selector: 'app-column',
    imports: [
        FormsModule,
        InlineInputComponent,
        CardComponent,
        // AsyncPipe,
        HasRoleDirective,
    ],
  templateUrl: './column.component.html',
  styleUrl: './column.component.scss'
})
export class ColumnComponent implements OnInit, OnDestroy {
  isEditing: boolean = false;
  editedTitle: string = '';
  isCreatingCard: boolean = false

  // Принимает объект доски от родительского компонента.
  @Input() column!: Column;

  // Принимает объект доски от родительского компонента.
  @Input() columns!: Column[];

  // Принимает карточки родительского компонента.
  @Input() cards!: Card[];

  @Input() boardId!: number;

  @Output() edit: EventEmitter<Column> = new EventEmitter<Column>();

  private store: Store = inject(Store);

  ngOnInit() {
    document.addEventListener('keydown', this.handleEscape, true);
  }

  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.handleEscape, true);
  }

  // get columnCards(): Card[] {
  //   return this.cards.filter(card => card.boardColumnId === this.column.id);
  // }

  /**
   * Возвращает отсортированный список карточек, относящихся к текущей колонке.
   *
   * Сначала фильтрует все карточки по полю boardColumnId, чтобы получить только те, которые принадлежат выбранной колонке.
   * Затем сортирует полученные карточки по полю order в порядке возрастания.
   *
   * @returns {Observable<Card[]>} Поток отсортированных карточек для данной колонки
   */
  // get filteredCards$(): Observable<Card[]> {
  //   return this.cards$.pipe(
  //     map(cards =>
  //       cards
  //         .filter(card => card.boardColumnId === this.column.id && !card.deletedAt)
  //         .sort((a, b) => a.order - b.order)
  //     )
  //   );
  // }
  get columnCards(): Card[] {
    return this.cards
      .filter(card => card.boardColumnId === this.column.id && !card.deletedAt)
      .sort((a, b) => a.order - b.order);
  }


  /**
   * Обрабатывает создание новой карточки в колонке.
   *
   * Проверяет, что введённый заголовок карточки не пустой. Если строка пустая или состоит только из пробелов,
   * метод ничего не делает.
   *
   * В противном случае формирует объект данных для создания карточки, включая идентификатор текущей колонки
   * и обрезанный заголовок карточки, и диспатчит экшен createCard для отправки запроса в стор.
   *
   * @param {string} title - Заголовок новой карточки, введённый пользователем
   * @returns {void}
   */
  onCreateCard(title: string): void {
    if (!title.trim()) return;

    const data: Partial<CreateCard> = {
      boardColumnId: this.column.id,
      title: title.trim()
    };

    this.store.dispatch(createCard({ data }));
    this.isCreatingCard = false;
  }

  /**
   * Включает режим редактирования колонки и заполняет временное поле текущим заголовком.
   *
   * @returns {void}
   */
  onEditClick(): void {
    this.isEditing = true;
    this.editedTitle = this.column.title;
  }

  /**
   * Подтверждает редактирование заголовка колонки.
   * Диспатчит изменение только если оно необходимо.
   *
   * @param newTitle - Новое значение заголовка
   */
  onUpdateColumn(newTitle: string): void {
    if (!newTitle || newTitle === this.column.title) {
      this.isEditing = false;
      return;
    }

    this.store.dispatch(updateColumn({ id: this.column.id, data: { title: newTitle } }));
    this.cancelColumnCreation();
  }

  /**
   * Архивирует колонку через NgRx.
   *
   * Диспатчит экшен archiveColumn с переданным идентификатором.
   *
   * @param columnId - идентификатор колонки
   */
  onArchiveColumn(columnId: number): void {
    this.store.dispatch(archiveColumn({ id: columnId }));
  }

  /**
   * Отменяет редактирование и закрывает поле ввода.
   *
   * @returns {void}
   */
  cancelColumnCreation(): void {
    this.isEditing = false;
  }

  /**
   * Отмена режима создания новой карточки.
   * Сбрасывает флаг isCreatingCard в false, скрывая форму создания карточки.
   *
   * @returns {void}
   */
  cancelCardCreation(): void {
    this.isCreatingCard = false;
  }

  /**
   * Глобальный обработчик нажатия клавиши Escape.
   * В зависимости от текущего состояния:
   * - Если активен режим создания карточки (isCreatingCard), отменяет его.
   * - Если активен режим редактирования (isEditing), отменяет редактирование карточки.
   *
   * @param event Событие клавиши клавиатуры.
   *
   * @returns {void}
   */
  handleEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;

    if (this.isCreatingCard) {
      this.cancelCardCreation();
    }

    if (this.isEditing) {
      this.cancelColumnCreation();
    }
  };
}
