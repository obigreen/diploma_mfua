import {
  Component,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {Card} from '../../../types/card.type';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {BoardMember} from '../../../types/board-member.type';
import {CardSelectComponent} from '../card-select/card-select.component';
import {ru} from 'date-fns/locale';
import {formatDistanceToNowStrict} from 'date-fns';
import {NgxDaterangepickerMd} from 'ngx-daterangepicker-material';
import {Column} from '../../../types/column.type';
import {AsyncPipe, DatePipe, NgClass} from '@angular/common';
import {QuillEditorComponent} from 'ngx-quill';
import moment from 'moment';
import {UpdateCard} from '../../../types/update-card.type';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  Observable,
  of,
  Subject,
  takeUntil
} from 'rxjs';
import {CardCommentComponent} from '../card-comment/card-comment.component';
import {CardComment} from '../../../types/card-comment.type';
import {UserAvatarComponent} from '../user-avatar/user-avatar.component';
import {archiveCard, updateCard} from '../../../store/cards/cards.actions';
import {Store} from '@ngrx/store';
import {DomSanitizer, SafeHtml} from '@angular/platform-browser';
import {selectCommentsByCardId} from '../../../store/card-comments/card-comments.selectors';
import {selectCardById} from '../../../store/cards/cards.selectors';
import {createCardComment} from '../../../store/card-comments/card-comments.actions';
import {selectMemberIdsByCardId} from '../../../store/card-members/card-members.selectors';
import * as CardMembersActions from '../../../store/card-members/card-members.actions';
import {selectAllBoardMembers} from '../../../store/board-members/board-members.selectors';
import {HasRoleDirective} from '../../directives/has-role.directive';
import {EnrichedTimeTracking, TimeInterval, TimeTracking, TotalTimeTracking} from '../../../types/time-tracking.type';
import {
  selectAllUserTimeTrackingByCard,
  selectTotalTimeByUser, selectTotalTimeByUserForCard,
  selectTotalTimeForCard,
  selectUserTimeTrackingsByCard
} from '../../../store/time-tracking/time-tracking.selectors';
import {UserInfo} from '../../../types/user-info.type';
import {selectUser} from '../../../store/auth/auth.selectors';
import {
  selectSortedBoardActionsByCard
} from '../../../store/board-action/board-action.selectors';
import {BoardAction, BoardActionWithUserInfo} from '../../../types/board-action.type';
import {ActivatedRoute, Router} from '@angular/router';
import {
  addTimeTracking,
  deleteTimeTracking,
  updateTimeTracking
} from '../../../store/time-tracking/time-tracking.actions';

@Component({
  standalone: true,
  selector: 'app-card',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CardSelectComponent,
    NgxDaterangepickerMd,
    NgClass,
    QuillEditorComponent,
    CardCommentComponent,
    UserAvatarComponent,
    AsyncPipe,
    HasRoleDirective,
    DatePipe,
  ],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
})
export class CardComponent implements OnInit, OnChanges, OnDestroy {
  @Input() card!: Card;
  @Input() columns!: Column[];
  @Input() boardId!: number;

  card$!: Observable<Card | undefined>;
  cardComments$!: Observable<CardComment[]>;
  boardMembers$!: Observable<BoardMember[]>;
  selectedCardMembers$!: Observable<number[]>;
  selectedCardMemberDetails$!: Observable<BoardMember[]>;
  cardMemberOptions$: Observable<{ label: string; value: number | null }[]> = of([]);
  cardCreator$!: Observable<BoardMember | null>;
  totalTime$!: Observable<TimeInterval>;
  currentUser$!: Observable<UserInfo | null>;
  userTime$!: Observable<TimeTracking[] | undefined>;
  allTimes$!: Observable<TimeTracking[]>;
  enrichedTimes$!: Observable<EnrichedTimeTracking[]>;
  actions$!: Observable<BoardAction[]>;
  enrichedActions$!: Observable<BoardActionWithUserInfo[]>;
  totalTimeByUser$!: Observable<TimeInterval | undefined>;

  // Сервисы
  private cardSubject = new BehaviorSubject<Card | null>(null);
  private store: Store = inject(Store);
  private sanitizer: DomSanitizer = inject(DomSanitizer);
  private router: Router = inject(Router);
  private route: ActivatedRoute = inject(ActivatedRoute);

  // UI-состояние
  modalOpen: boolean = false;
  isEditing: boolean = false;
  boardMembers!: BoardMember[];
  showTimeForm: boolean = false;

  // Поля редактирования карточки
  updatedTitle: string = '';
  updatedDescription: string | null = null;
  dueDate: { startDate: moment.Moment, endDate: moment.Moment } | null = null;
  newCommentText: string = '';
  selectedDate: Date = new Date();
  updatedDate!: { startDate: Date; endDate: Date };
  timeInput: string = '';
  updatedTimeInput: string = '';
  editingTrackingId: number | null = null;

  // Опции селекторов
  statusOptions: { label: string; value: number }[] = [];
  priorityOptions: { label: string; value: 'low' | 'medium' | 'high' | 'none' }[] = [
    {label: 'Нет приоритета', value: 'none'},
    {label: 'Низкий', value: 'low'},
    {label: 'Средний', value: 'medium'},
    {label: 'Высокий', value: 'high'}
  ];

  // Настройки редактора
  editorModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      [{list: 'ordered'}, {list: 'bullet'}],
      ['link']
    ]
  };

  showDetails = false;

  toggleDetails(): void {
    this.showDetails = !this.showDetails;
  }

  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(
        map(params => params.get('card')),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(cardId => {
        this.modalOpen = +(cardId as string) === this.card.id;
      });


    this.boardMembers$ = this.store.select(selectAllBoardMembers);
    this.store.select(selectAllBoardMembers).subscribe({
      next: (boardMembers: BoardMember[]) => {
        this.boardMembers = boardMembers;
      }
    });
    this.card$ = this.store.select(selectCardById(this.card.id));
    this.cardComments$ = this.store.select(selectCommentsByCardId(this.card.id)).pipe(
      map(comments => [...comments])
    );
    this.selectedCardMembers$ = this.store.select(selectMemberIdsByCardId(this.card.id));
    this.selectedCardMemberDetails$ = combineLatest([
      this.boardMembers$,
      this.selectedCardMembers$
    ]).pipe(
      map(([boardMembers, selectedIds]) =>
        selectedIds
          .map((id) => boardMembers.find((m) => m.memberId === id))
          .filter((m): m is BoardMember => !!m)
      )
    );
    this.cardCreator$ = combineLatest([
      this.boardMembers$,
      this.card$
    ]).pipe(
      map(([members, card]) => {
        if (!card) return null;
        return members.find(m => m.memberId === card.creatorId) || null;
      })
    );

    // Формируем опции для выбора статуса (по колонкам доски)
    this.statusOptions = this.columns.map(col => ({
      label: col.title,
      value: col.id
    }));

    this.cardMemberOptions$ = this.boardMembers$.pipe(
      map((members) => [
        ...members.map((member) => ({
          label: member.fullName,
          value: member.memberId
        }))
      ])
    );

    this.totalTime$ = this.store.select(selectTotalTimeForCard(this.card.id));
    this.totalTimeByUser$ = this.store.select(selectTotalTimeByUserForCard(this.card.id));
    this.currentUser$ = this.store.select(selectUser);
    this.store.select(selectTotalTimeByUser).subscribe(data => console.log(data));

    this.userTime$ = this.store.select(selectUserTimeTrackingsByCard(this.card.id));

    this.allTimes$ = this.store.select(selectAllUserTimeTrackingByCard(this.card.id));
    this.enrichedTimes$ = this.allTimes$.pipe(
      map((times) => {
        return times.map(t => {
          const member = this.boardMembers.find(m => m.memberId === t.userId);
          const fullName = member ? member.fullName : `Пользователь id${t.userId}`;
          return {...t, fullName};
        });
      })
    );

    this.enrichedActions$ = combineLatest([
      this.store.select(selectSortedBoardActionsByCard(this.card.id)),
      of(this.boardMembers)
    ]).pipe(
      map(([actions, members]) => {
        return actions.map(action => {
          const user = members.find(m => m.memberId === action.userId);
          const targetUser = action.targetUserId
            ? members.find(m => m.memberId === action.targetUserId)
            : null;

          return {
            ...action,
            fullName: user ? user.fullName : `Пользователь ${action.userId}`,
            targetFullName: targetUser ? targetUser.fullName : ''
          };
        });
      })
    );


    // Глобальный обработчик нажатия ESC (для отмены редактирования/закрытия модалки)
    document.addEventListener('keydown', this.handleEscape, true);
  }

  ngOnChanges(): void {
    if (this.card) {
      // Создаём копию карточки и пушим в реактивное состояние
      const cardCopy = {...this.card};
      this.cardSubject.next(cardCopy);

      // Заполняем поля для редактирования (заголовок и описание)
      this.updatedTitle = cardCopy.title;
      this.updatedDescription = cardCopy.description || null;

      // Преобразуем срок (dueDate) в объект с moment-датами
      if (cardCopy.dueDate) {
        const date = moment(cardCopy.dueDate);
        this.dueDate = {startDate: date, endDate: date};
      }
    }
  }

  ngOnDestroy(): void {
    // Удаляем глобальный обработчик клавиши ESC при уничтожении компонента
    document.removeEventListener('keydown', this.handleEscape, true);
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Возвращает безопасное описание текущей карточки для вставки в HTML.
   *
   * Заменяет неразрывные пробелы на обычные и применяет DomSanitizer для безопасного отображения HTML-контента.
   *
   * @returns {SafeHtml | null} Безопасное описание карточки или null, если описание отсутствует
   */
  get safeDescription(): SafeHtml | null {
    const desc = this.cardSubject.value?.description;
    if (!desc) return null;

    const cleaned = desc
      .replace(/&nbsp;/g, ' ')
      .replace(/<p><\/p>/g, '<br>')
      .replace(/<p><br><\/p>/g, '<br>')

    return this.sanitizer.bypassSecurityTrustHtml(cleaned);
  }


  /**
   * Проверяет валидность текста нового комментария.
   *
   * Валидным считается текст, если он не пустой и не состоит только из пробелов.
   *
   * @returns {boolean} true — если текст комментария допустим для отправки, иначе false
   */
  isContentValid(): boolean {
    return this.newCommentText?.trim().length > 0;
  }

  /**
   * Возвращает строку, отображающую сколько времени прошло с указанной даты.
   *
   * Форматирует дату в человекочитаемый вид, например: "3 минуты назад" или "2 дня назад", используя русскую локализацию.
   *
   * @param {string} date Дата в формате строки (ISO)
   * @returns {string} Отформатированная строка с указанием прошедшего времени
   */
  getCreatedOrUpdatedAgo(date: string): string {
    return formatDistanceToNowStrict(new Date(date), {addSuffix: true, locale: ru});
  }

  /**
   * TODO изменить логику и сохранять массив участников при снятии блюра с селекта, на бэке тоже надо изменить логику для этого
   * Обновляет список участников карточки задачи.
   *
   * Сравнивает новый список пользователей с предыдущим и диспатчит соответствующие действия:
   * добавление новых участников и удаление тех, кто был снят.
   * Используется для синхронизации состояния участников карточки с глобальным Store.
   *
   * @param {number[]} userIds Массив ID пользователей, выбранных в данный момент
   * @param {number[]} previousIds Массив ID пользователей, привязанных к карточке до изменения
   */
  onCardMemberChange(userIds: number[], previousIds: number[]): void {
    const added = userIds.filter(id => !previousIds.includes(id));
    const removed = previousIds.filter(id => !userIds.includes(id));

    added.forEach(userId => {
      this.store.dispatch(CardMembersActions.addCardMember({
        cardId: this.card.id,
        userId,
        boardId: this.boardId
      }));
    });

    removed.forEach(userId => {
      this.store.dispatch(CardMembersActions.removeCardMember({
        cardId: this.card.id,
        userId,
        boardId: this.boardId
      }));
    });
  }

  /**
   * Обновляет приоритет карточки.
   *
   * Сравнивает новый приоритет с текущим значением карточки и диспатчит изменения только если они различаются.
   *
   * @param {('low' | 'medium' | 'high' | 'none')} priority Новый приоритет карточки
   * @param {Card} card Текущая карточка
   */
  onPriorityChange(priority: 'low' | 'medium' | 'high' | 'none', card: Card): void {
    if (!card || card.priority === priority) return;
    this.store.dispatch(updateCard({id: card.id, changes: {priority}, boardId: this.boardId}));
  }

  /**
   * Обновляет статус карточки (колонку).
   *
   * Сравнивает новый идентификатор колонки с текущим и диспатчит изменения только если они различаются.
   *
   * @param {number} newColumnId Новый идентификатор колонки
   * @param {Card} card Текущая карточка
   */
  onStatusChange(newColumnId: number, card: Card): void {
    if (!card || card.boardColumnId === newColumnId) return;
    this.store.dispatch(updateCard({id: card.id, changes: {boardColumnId: newColumnId}, boardId: this.boardId}));
  }

  /**
   * Обновляет дату дедлайна карточки.
   *
   * Преобразует новую дату в формат ISO и диспатчит изменения только если дата отличается от текущей.
   *
   * @param {{ startDate: moment.Moment; endDate: moment.Moment }} newDate Новая дата дедлайна
   * @param {Card} card Текущая карточка
   */
  onDueDateChange(newDate: { startDate: moment.Moment; endDate: moment.Moment }, card: Card): void {
    if (!newDate?.startDate) return;

    const formattedNewDate = newDate.startDate.toISOString();
    if (!card || card.dueDate === formattedNewDate) return;

    this.store.dispatch(updateCard({id: card.id, changes: {dueDate: formattedNewDate}, boardId: this.boardId}));
  }

  /**
   * Обновляет данные карточки (заголовок и описание).
   *
   * Сравнивает текущие данные карточки с введёнными пользователем и диспатчит изменения только если они различаются.
   *
   * @param {Card} card Текущая карточка
   */
  onUpdateCard(card: Card): void {
    const trimmedTitle = this.updatedTitle.trim();
    const trimmedDescription = this.updatedDescription?.trim() ?? null;

    const changes: UpdateCard = {};

    if (card.title !== trimmedTitle) {
      changes.title = trimmedTitle;
    }

    if (card.description !== trimmedDescription) {
      changes.description = trimmedDescription;
    }

    if (Object.keys(changes).length > 0) {
      this.store.dispatch(updateCard({id: card.id, changes, boardId: this.boardId}));
    }

    this.cancelCardEditing();
  }

  /**
   * Архивирует карточку.
   *
   * Диспатчит экшен архивирования карточки по её идентификатору.
   *
   * @param {number} cardId Идентификатор карточки
   */
  onArchiveCard(cardId: number): void {
    if (!cardId) return;
    this.store.dispatch(archiveCard({id: cardId}));
  }

  /**
   * Включает режим редактирования карточки.
   *
   * @returns {void}
   */
  startCardEditing(): void {
    this.isEditing = true;
  }

  /**
   * Выключает режим редактирования карточки.
   *
   * @returns {void}
   */
  cancelCardEditing(): void {
    this.isEditing = false;
  }

  startTimeTrackingEditing(tracking: TimeTracking): void {
    this.editingTrackingId = tracking.id;

    // Восстанавливаем введённую дату (в формате YYYY-MM-DD)
    const date = new Date(tracking.date);

    this.updatedDate = {
      startDate: date,
      endDate: date
    };

    // Переводим часы и минуты в строку вида "2ч 30м"
    const { hours, minutes } = tracking.totalTime;
    const parts = [];
    if (hours) parts.push(`${hours}ч`);
    if (minutes) parts.push(`${minutes}м`);
    this.updatedTimeInput = parts.join(' ');
  }

  cancelTimeTrackingEditing(): void {
    this.editingTrackingId = null;
  }

  /**
   * Закрывает форму редактирования без сохранения.
   */
  closeEditModal(): void {
    this.cancelCardEditing();
    this.updatedTitle = this.card.title;
    this.updatedDescription = this.card.description || '';
  }

  /**
   * Открывает модальное окно для создания новой доски.
   *
   * @returns {void}
   */
  openModal(cardId: number): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {card: cardId},
      queryParamsHandling: 'merge'
    });

    this.modalOpen = true;
  }

  /**
   * Закрывает модальное окно карточки.
   *
   * @returns {void}
   */
  closeModal(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {card: null},
      queryParamsHandling: 'merge'
    });

    this.modalOpen = false;
    this.cancelCardEditing();
  }

  /**
   * Обработчик нажатия клавиши Escape.
   *
   * Срабатывает только если модальное окно открыто.
   * Если пользователь находится в режиме редактирования, закрывает форму редактирования.
   * Иначе закрывает само модальное окно карточки.
   *
   * @param event Событие клавиатуры (KeyboardEvent)
   */
  handleEscape = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.modalOpen) return;

    if (this.isEditing) {
      this.closeEditModal();
    } else {
      this.closeModal();
    }
  };

  /**
   * Отправляет новый комментарий родительскому компоненту.
   *
   * Проверяет, что текст комментария не пустой или не состоит только из пробелов.
   * После успешной отправки очищает поле ввода и завершает режим написания комментария.
   *
   * @returns {void}
   */
  onCreateComment(): void {
    if (!this.isContentValid()) {
      return;
    }

    const data = {
      boardCardId: this.card.id,
      text: this.newCommentText.trim()
    };

    this.store.dispatch(createCardComment({data}));

    // Очищаем поле после отправки
    this.newCommentText = '';
  }

  submitTimeTracking(): void {
    const totalTime = this.timeInput.trim();
    if (!totalTime) return;

    const formattedDate = this.formatDate(this.selectedDate);

    this.store.dispatch(addTimeTracking({
      boardId: this.boardId,
      boardCardId: this.card.id,
      totalTime,
      date: formattedDate
    }));

    this.timeInput = '';
    this.selectedDate = new Date();
  }

  onUpdateTimeTracking() {
    if (!this.updatedTimeInput || !this.editingTrackingId || !this.updatedDate) return;

    const formattedDate: string = this.formatDate(this.updatedDate);

    this.store.dispatch(updateTimeTracking({
      id: this.editingTrackingId,
      totalTime: this.updatedTimeInput.trim(),
      date: formattedDate,
      boardId: this.boardId
    }));

    this.cancelTimeTrackingEditing();
    this.updatedTimeInput = '';
    this.updatedDate = {startDate: new Date(), endDate: new Date()};
  }

  onDeleteTimeTracking(id: number): void {
    this.store.dispatch(deleteTimeTracking({ id, boardId: this.boardId }));
  }


  private formatDate(date: any): string {
    const actualDate = date.startDate ? date.startDate.toDate?.() || date.startDate : date;

    const year = actualDate.getFullYear();
    const month = (`0${actualDate.getMonth() + 1}`).slice(-2);
    const day = (`0${actualDate.getDate()}`).slice(-2);
    return `${year}-${month}-${day}`;
  }

  openTimeForm(): void {
    this.showTimeForm = true;
  }

  closeTimeForm(): void {
    this.showTimeForm = false;
  }
}
