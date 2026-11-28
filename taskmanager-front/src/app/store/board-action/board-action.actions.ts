import { createAction, props } from '@ngrx/store';
import {BoardAction} from '../../types/board-action.type';

export const loadBoardActions = createAction(
  '[BoardAction] Load Board Actions',
  props<{ boardId: number; }>()
);

export const loadBoardActionsSuccess = createAction(
  '[BoardAction] Load Board Actions Success',
  props<{ data: BoardAction[] }>()
);

export const loadBoardActionsFailure = createAction(
  '[BoardAction] Load Board Actions Failure',
  props<{ error: any }>()
);
