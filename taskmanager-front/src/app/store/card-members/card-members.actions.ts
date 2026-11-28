import {createAction, props} from '@ngrx/store';
import {CardMember} from '../../types/card-member.type';

/**
 * Загрузка участников карточек по boardId
 */
export const loadCardMembers = createAction(
  '[CardMembers] Load Card Members',
  props<{ boardId: number }>()
);

/**
 * Успешная загрузка участников
 */
export const loadCardMembersSuccess = createAction(
  '[CardMembers] Load Card Members Success',
  props<{ cardMembers: CardMember[] }>()
);

/**
 * Ошибка при загрузке участников
 */
export const loadCardMembersFailure = createAction(
  '[CardMembers] Load Card Members Failure',
  props<{ error: string }>()
);

/**
 * Добавление участника в карточку
 */
export const addCardMember = createAction(
  '[CardMembers] Add Card Member',
  props<{ cardId: number; userId: number, boardId: number }>()
);

/**
 * Успешное добавление участника
 */
export const addCardMemberSuccess = createAction(
  '[CardMembers] Add Card Member Success',
  props<{ member: CardMember, boardId: number }>()
);

/**
 * Ошибка при добавлении участника
 */
export const addCardMemberFailure = createAction(
  '[CardMembers] Add Card Member Failure',
  props<{ error: any }>()
);

/**
 * Удаление участника из карточки
 */
export const removeCardMember = createAction(
  '[CardMembers] Remove Card Member',
  props<{ cardId: number; userId: number, boardId: number }>()
);

/**
 * Успешное удаление участника
 */
export const removeCardMemberSuccess = createAction(
  '[CardMembers] Remove Card Member Success',
  props<{ cardId: number; userId: number, boardId: number }>()
);

/**
 * Ошибка при удалении участника
 */
export const removeCardMemberFailure = createAction(
  '[CardMembers] Remove Card Member Failure',
  props<{ error: any }>()
);
