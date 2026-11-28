import {ChangeDetectionStrategy, Component, EventEmitter, inject, Input, OnInit, Output} from '@angular/core';
import {CardComment} from '../../../types/card-comment.type';
import {AsyncPipe, DatePipe} from '@angular/common';
import {BoardMember} from '../../../types/board-member.type';
import {QuillEditorComponent} from 'ngx-quill';
import {FormsModule} from '@angular/forms';
import {AuthService} from '../../../core/auth/auth.service';
import {UserAvatarComponent} from '../user-avatar/user-avatar.component';
import {UserInfo} from '../../../types/user-info.type';
import {Store} from '@ngrx/store';
import {deleteCardComment, updateCardComment} from '../../../store/card-comments/card-comments.actions';
import {Observable} from 'rxjs';
import {selectUser} from '../../../store/auth/auth.selectors';

@Component({
  selector: 'app-card-comment',
  imports: [
    DatePipe,
    QuillEditorComponent,
    FormsModule,
    UserAvatarComponent,
    AsyncPipe,
  ],
  templateUrl: './card-comment.component.html',
  styleUrl: './card-comment.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardCommentComponent implements OnInit {
  @Input() cardComment!: CardComment;
  @Input() boardMembers!: BoardMember[];

  private store: Store = inject(Store);

  currentUser$!: Observable<UserInfo | null>;
  isEditing: boolean = false;
  editedContent: string = '';

  // Настройки редактора
  editorModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link']
    ]
  };

  ngOnInit() {
    this.currentUser$ = this.store.select(selectUser);
  }

  /**
   * Возвращает участника (BoardMember), который оставил комментарий.
   *
   * Ищет пользователя в списке boardMembers по commentatorId комментария.
   *
   * @returns {BoardMember | undefined} Найденный участник или undefined, если участник не найден
   */
  get commentator(): BoardMember | undefined {
    return this.boardMembers.find(m => m.memberId === this.cardComment.commentatorId);
  }

  /**
   * Переводит комментарий в режим редактирования.
   *
   * Копирует текущий текст комментария в локальную переменную для редактирования.
   *
   * @returns {void}
   */
  startEdit(): void {
    this.isEditing = true;
    this.editedContent = this.cardComment.text;
  }

  /**
   * Отменяет режим редактирования комментария.
   *
   * Очищает введённый текст и выходит из режима редактирования.
   *
   * @returns {void}
   */
  cancelEdit(): void {
    this.isEditing = false;
    this.editedContent = '';
  }

  /**
   * Отправляет отредактированный комментарий родителю.
   *
   * Если текст изменился и не пустой, эмитит событие обновления комментария.
   * Завершает режим редактирования.
   *
   * @returns {void}
   */
  onUpdateComment(): void {
    const trimmedText = this.editedContent.trim();
    if (!trimmedText) return;

    this.store.dispatch(updateCardComment({ id: this.cardComment.id, text: trimmedText }));

    this.cancelEdit();
  }

  /**
   * Отправляет событие удаления комментария родителю.
   *
   * Эмитит ID комментария, который необходимо удалить.
   *
   * @returns {void}
   */
  onDeleteComment(): void {
    this.store.dispatch(deleteCardComment({ id: this.cardComment.id }));
  }
}
