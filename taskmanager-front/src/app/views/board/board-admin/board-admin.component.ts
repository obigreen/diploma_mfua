import {Component, inject, OnInit} from '@angular/core';
import {SectionHeaderComponent} from "../../../shared/components/section-header/section-header.component";
import {BreadcrumbItem} from '../../../types/breadcramb-item.type';
import {ActivatedRoute, ParamMap} from '@angular/router';
import {ToastrService} from 'ngx-toastr';
import {Board} from '../../../types/board.type';
import {AsyncPipe, DatePipe, NgClass} from '@angular/common';
import {BoardMember} from '../../../types/board-member.type';
import {
  selectBoardOwner,
  selectSortedBoardMembers
} from '../../../store/board-members/board-members.selectors';
import {filter, Observable, switchMap} from 'rxjs';
import {Store} from '@ngrx/store';
import {selectSelectedBoard} from '../../../store/boards/boards.selectors';
import {deleteBoardMember, loadBoardMembers} from '../../../store/board-members/board-members.actions';
import {loadBoardById} from '../../../store/boards/boards.actions';
import {deleteInviteLink, generateInviteLink, loadInviteLink} from '../../../store/invite-link/invite-link.actions';
import {selectInviteLink} from '../../../store/invite-link/invite-link.selectors';

@Component({
  selector: 'app-board-admin',
  imports: [
    SectionHeaderComponent,
    DatePipe,
    NgClass,
    AsyncPipe
  ],
  templateUrl: './board-admin.component.html',
  styleUrl: './board-admin.component.scss'
})
export class BoardAdminComponent implements OnInit {
  // Заголовок и хлебные крошки
  title: string = 'Администрирование';
  breadcrumbs: BreadcrumbItem[] = [];

  // Данные для доски
  boardId!: number;
  hasInviteLinkCopy: boolean = false;
  selectedBoard$!: Observable<Board | null>;
  sortedBoardMembers$!: Observable<BoardMember[] | null>;
  boardOwner$!: Observable<BoardMember | null>;
  inviteLink$!: Observable<string | null>;

  // Сервисы
  private route: ActivatedRoute = inject(ActivatedRoute);
  private toastr: ToastrService = inject(ToastrService);
  private store: Store = inject(Store);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap): void => {
      this.boardId = Number(params.get('id'));

      this.store.dispatch(loadBoardById({ boardId: this.boardId }));
      this.store.dispatch(loadBoardMembers({ boardId: this.boardId }));
      this.store.dispatch(loadInviteLink({ boardId: this.boardId }));

      this.selectedBoard$ = this.store.select(selectSelectedBoard);
      this.selectedBoard$ = this.store.select(selectSelectedBoard);
      this.inviteLink$ = this.store.select(selectInviteLink);

      this.sortedBoardMembers$ = this.selectedBoard$.pipe(
        switchMap(board => this.store.select(selectSortedBoardMembers(board?.ownerId)))
      );

      this.boardOwner$ = this.selectedBoard$.pipe(
        switchMap(board => this.store.select(selectBoardOwner(board?.ownerId)))
      );

      this.selectedBoard$.pipe(
        filter((board: Board | null): board is Board => !!board && !('errorsMessages' in board))
      ).subscribe({
        next: (board: Board): void => {
          this.breadcrumbs = [
            { label: 'Доски', url: '/boards' },
            { label: board.title, url: `/board/${board.id}` },
            { label: 'Администрирование', url: `/board/${board.id}/board-admin` }
          ];
        },
        error: () => {
          this.toastr.error('Ошибка при загрузке доски');
        }
      });
    });
  }

  /**
   * Удаляет участника доски по его идентификатору.
   *
   * Диспатчит действие удаления участника через NgRx Store. После успешного удаления пользователь исключается
   * из списка участников доски.
   *
   * @param boardMemberId — ID участника, подлежащего удалению.
   * @returns void
   */
  onDeleteBoardMember(boardMemberId: number): void {
    this.store.dispatch(deleteBoardMember({ boardId: this.boardId, memberId: boardMemberId }));
  }

  /**
   * Генерирует новую инвайт-ссылку для текущей доски.
   *
   * Диспатчит действие генерации ссылки через NgRx Store. После успешного ответа ссылка сохраняется в состоянии
   * и отображается пользователю.
   * @returns void
   */
  onGenerateInviteLink(): void {
    this.store.dispatch(generateInviteLink({ boardId: this.boardId }));
  }

  /**
   * Копирует инвайт-ссылку в буфер обмена.
   *
   * Формирует полный URL для приглашения и копирует его с помощью navigator.clipboard. При успешном копировании показывает
   * уведомление. В случае ошибки выводит сообщение в консоль и отображает ошибку.
   *
   * @returns void
   */
  copyInviteLink(inviteLink: string): void {
    if (inviteLink) {
      const fullLink: string = `http://localhost:4200/confirm-invitation?invite-code=${inviteLink}`;

      navigator.clipboard.writeText(fullLink).then(() => {
        this.hasInviteLinkCopy = true;
        this.toastr.success('Ссылка скопирована в буфер обмена');
        setTimeout(() => (this.hasInviteLinkCopy = false), 2000);
      }).catch(err => {
        this.toastr.error('Ошибка при сохранении ссылки в буфер обмена');
        console.error('Ошибка при сохранении ссылки в буфер обмена:', err);
      });
    }
  }

  /**
   * Удаляет текущую инвайт-ссылку для доски.
   *
   * Диспатчит действие удаления ссылки через NgRx Store. После удаления ссылка исключается из состояния.
   * @returns void
   */
  onDeleteInviteLink(): void {
    this.store.dispatch(deleteInviteLink({ boardId: this.boardId }));
  }
}
