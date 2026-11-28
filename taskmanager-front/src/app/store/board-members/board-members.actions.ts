import {createAction, props} from '@ngrx/store';
import {BoardMember} from '../../types/board-member.type';

export const loadBoardMembers = createAction(
  '[BoardMembers] Load Board Members',
  props<{ boardId: number }>()
);

export const loadBoardMembersSuccess = createAction(
  '[BoardMembers] Load Board Members Success',
  props<{ members: BoardMember[] }>()
);

export const loadBoardMembersFailure = createAction(
  '[BoardMembers] Load Board Members Failure',
  props<{ error: any }>()
);

/**
 * Удаление участника доски
 */
export const deleteBoardMember = createAction(
  '[BoardMembers] Delete Board Member',
  props<{ boardId: number; memberId: number }>()
);

/**
 * Успешное удаление участника
 */
export const deleteBoardMemberSuccess = createAction(
  '[BoardMembers] Delete Board Member Success',
  props<{ memberId: number }>()
);

/**
 * Ошибка при удалении
 */
export const deleteBoardMemberFailure = createAction(
  '[BoardMembers] Delete Board Member Failure',
  props<{ error: any }>()
);

