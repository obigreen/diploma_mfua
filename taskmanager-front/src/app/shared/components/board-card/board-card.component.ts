import {Component, EventEmitter, Input, Output} from '@angular/core';
import {Board} from '../../../types/board.type';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {HasRoleDirective} from "../../directives/has-role.directive";

@Component({
  selector: 'app-board-card',
    imports: [
        FormsModule,
        ReactiveFormsModule,
        RouterLink,
        HasRoleDirective
    ],
  templateUrl: './board-card.component.html',
  styleUrl: './board-card.component.scss'
})
export class BoardCardComponent {
  // Принимает объект доски от родительского компонента.
  @Input() board!: Board;

  // Событие, которое эмитится при попытке архивировать доску.
  @Output() archive: EventEmitter<number> = new EventEmitter<number>();

  // Событие, которое эмитится при клике на кнопку редактирования доски.
  @Output() edit: EventEmitter<Board> = new EventEmitter<Board>();

  /**
   * Обрабатывает клик по кнопке редактирования доски.
   *
   * Останавливает всплытие события, чтобы предотвратить срабатывание routerLink на родительском элементе карточки доски.
   * Затем эмитит объект текущей доски (board) в родительский компонент через событие edit — например, для открытия
   * модального окна с формой редактирования.
   *
   * @param event - Событие клика мыши (используется для остановки всплытия)
   * @returns {void}
   */
  onEditClick(event: MouseEvent): void {
    event.stopPropagation();
    this.edit.emit(this.board);
  }

  /**
   * Обрабатывает клик по кнопке архивирования.
   *
   * Останавливает всплытие события, чтобы избежать срабатывания routerLink на родительском элементе.
   * Эмитит id текущей доски в родительский компонент через событие archive — например, для архивирования доски
   * или открытия подтверждающего модального окна.
   *
   * @param event - Событие клика мыши (используется для остановки всплытия)
   * @returns {void}
   */
  onArchiveClick(event: MouseEvent): void {
    event.stopPropagation();
    this.archive.emit(this.board.id);
  }
}
