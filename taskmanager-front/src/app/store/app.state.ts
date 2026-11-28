import {cardsReducer} from './cards/cards.reducer';
import {ActionReducerMap} from '@ngrx/store';
import {cardCommentsReducer} from './card-comments/card-comments.reducer';
import {cardMembersReducer} from './card-members/card-members.reducer';
import {columnsReducer} from './columns/columns.reducer';
import {boardsReducer} from './boards/boards.reducer';
import {boardMembersReducer} from './board-members/board-members.reducer';
import {inviteLinkReducer} from './invite-link/invite-link.reducer';
import {authReducer} from './auth/auth.reducer';
import {userReducer} from './users/user.reducer';
import {timeTrackingReducer} from './time-tracking/time-tracking.reducer';
import {boardActionReducer} from './board-action/board-action.reducer';

/**
 * Интерфейс состояния всего приложения.
 *
 * Описывает структуру глобального стора, где каждый ключ соответствует своему редьюсеру.
 * Здесь определён единственный срез состояния — `cards`, отвечающий за управление карточками.
 */
export interface AppState {
  auth: ReturnType<typeof authReducer>;
  user: ReturnType<typeof userReducer>;
  boards: ReturnType<typeof boardsReducer>;
  inviteLink: ReturnType<typeof inviteLinkReducer>;
  boardMembers: ReturnType<typeof boardMembersReducer>;
  columns: ReturnType<typeof columnsReducer>;
  cards: ReturnType<typeof cardsReducer>;
  cardComments: ReturnType<typeof cardCommentsReducer>;
  cardMembers: ReturnType<typeof cardMembersReducer>;
  timeTracking: ReturnType<typeof timeTrackingReducer>;
  boardActions: ReturnType<typeof boardActionReducer>;
}

/**
 * Карта всех редьюсеров приложения.
 *
 * Связывает ключи из AppState с соответствующими редьюсерами.
 * Используется при настройке StoreModule в AppModule для регистрации редьюсеров.
 */
export const appReducers: ActionReducerMap<AppState> = {
  auth: authReducer,
  user: userReducer,
  boards: boardsReducer,
  inviteLink: inviteLinkReducer,
  boardMembers: boardMembersReducer,
  columns: columnsReducer,
  cards: cardsReducer,
  cardComments: cardCommentsReducer,
  cardMembers: cardMembersReducer,
  timeTracking: timeTrackingReducer,
  boardActions: boardActionReducer
};
