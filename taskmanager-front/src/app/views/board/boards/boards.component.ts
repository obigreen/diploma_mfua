import {Component, inject, OnInit} from '@angular/core';
import {SectionHeaderComponent} from '../../../shared/components/section-header/section-header.component';
import {BreadcrumbItem} from '../../../types/breadcramb-item.type';
import {BoardCardComponent} from '../../../shared/components/board-card/board-card.component';
import {Board} from '../../../types/board.type';
import {FormBuilder, FormsModule} from '@angular/forms';
import {CreateBoard} from '../../../types/create-board.type';
import {UpdateBoard} from '../../../types/update-board.type';
import {RouterLink} from '@angular/router';
import {Store} from '@ngrx/store';
import {filter, Observable, take} from 'rxjs';
import {archiveBoard, createBoard, loadBoards, updateBoard} from '../../../store/boards/boards.actions';
import {selectAllBoards} from '../../../store/boards/boards.selectors';
import {AsyncPipe} from '@angular/common';
import {selectIsLoggedIn} from '../../../store/auth/auth.selectors';
import {HasRoleDirective} from '../../../shared/directives/has-role.directive';

@Component({
  selector: 'app-boards',
  imports: [
    SectionHeaderComponent,
    BoardCardComponent,
    FormsModule,
    RouterLink,
    AsyncPipe,
    HasRoleDirective
  ],
  templateUrl: './boards.component.html',
  styleUrl: './boards.component.scss'
})
export class BoardsComponent implements OnInit {
  // Заголовок и хлебные крошки
  title: string = 'Доски';
  breadcrumbs: BreadcrumbItem[] = [{ label: 'Доски', url: '/boards' }];

  // Данные для доски
  boards$!: Observable<Board[]>;
  modalOpen: boolean = false;
  editModalOpen: boolean = false;
  newBoard: CreateBoard = {title: ''};
  editBoardId: number | null = null;
  editBoard: UpdateBoard = {};

  // Сервисы
  private fb: FormBuilder = inject(FormBuilder);
  private store: Store = inject(Store);

  ngOnInit(): void {
    this.store.select(selectIsLoggedIn).pipe(
      take(1),
      filter((isLoggedIn) => isLoggedIn)
    ).subscribe(() => {
      this.store.dispatch(loadBoards());
    });

    this.boards$ = this.store.select(selectAllBoards);
  }

  /**
   * Инициирует создание новой доски.
   *
   * Отправляет экшен createBoard с данными новой доски и закрывает модальное окно.
   * @returns {void}
   */
  onCreateBoard(): void {
    const data: CreateBoard = this.newBoard;
    this.store.dispatch(createBoard({ data }));
    this.closeModal();
  }

  /**
   * Инициирует обновление существующей доски.
   *
   * Проверяет наличие идентификатора, формирует DTO и диспатчит экшен updateBoard.
   * После отправки изменений закрывает окно редактирования.
   * @returns {void}
   */
  onUpdateBoard(): void {
    if (!this.editBoardId) return;

    const { title, description } = this.editBoard;

    const data: UpdateBoard = {
      title: title?.trim(),
      description: description?.trim() === '' ? null : description?.trim(),
      // ownerId: this.editBoard.ownerId ?? undefined
    };

    this.store.dispatch(updateBoard({ boardId: this.editBoardId, data }));
    this.closeEditModal();
  }

  /**
   * Инициирует архивирование доски.
   * Отправляет экшен archiveBoard с идентификатором доски.
   *
   * @param boardId - Идентификатор доски для перемещения в архив
   * @returns {void}
   */
  onArchiveBoard(boardId: number): void {
    this.store.dispatch(archiveBoard({ boardId }));
  }

  /**
   * Открывает модальное окно для создания новой доски.
   *
   * @returns {void}
   */
  openModal(): void {
    this.modalOpen = true;
    this.newBoard = {title: ''};
  }

  /**
   * Открывает модальное окно для редактирования доски.
   *
   * @returns {void}
   */
  openEditModal(board: Board): void {
    this.editModalOpen = true;
    this.editBoardId = board.id;
    this.editBoard = {
      title: board.title,
      description: board.description || '',
      // ownerId: board.ownerId || null
    };

    // this.fetchAdmins();
  }

  /**
   * Закрывает модальное окно для создания новой доски.
   *
   * @returns {void}
   */
  closeModal(): void {
    this.modalOpen = false;
  }

  /**
   * Открывает модальное окно для редактирования доски.
   *
   * @returns {void}
   */
  closeEditModal(): void {
    this.editModalOpen = false;
    this.editBoard = {
      title: '',
      description: '',
      // ownerId: null
    };
  }
}
