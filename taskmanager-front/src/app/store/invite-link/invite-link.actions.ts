import {createAction, props} from '@ngrx/store';

/**
 * Запрос инвайт-ссылки
 */
export const loadInviteLink = createAction(
  '[InviteLink] Load Invite Link',
  props<{ boardId: number }>()
);

/**
 * Успешная загрузка
 */
export const loadInviteLinkSuccess = createAction(
  '[InviteLink] Load Invite Link Success',
  props<{ inviteLink: string }>()
);

/**
 * Ошибка загрузки
 */
export const loadInviteLinkFailure = createAction(
  '[InviteLink] Load Invite Link Failure',
  props<{ error: any }>()
);

/**
 * Генерация новой инвайт-ссылки
 */
export const generateInviteLink = createAction(
  '[InviteLink] Generate Invite Link',
  props<{ boardId: number }>()
);

/**
 * Успешная генерация ссылки
 */
export const generateInviteLinkSuccess = createAction(
  '[InviteLink] Generate Invite Link Success',
  props<{ inviteLink: string }>()
);

/**
 * Ошибка при генерации
 */
export const generateInviteLinkFailure = createAction(
  '[InviteLink] Generate Invite Link Failure',
  props<{ error: any }>()
);

/**
 * Удаление инвайт-ссылки
 */
export const deleteInviteLink = createAction(
  '[InviteLink] Delete Invite Link',
  props<{ boardId: number }>()
);

/**
 * Успешное удаление
 */
export const deleteInviteLinkSuccess = createAction(
  '[InviteLink] Delete Invite Link Success'
);

/**
 * Ошибка при удалении
 */
export const deleteInviteLinkFailure = createAction(
  '[InviteLink] Delete Invite Link Failure',
  props<{ error: any }>()
);
