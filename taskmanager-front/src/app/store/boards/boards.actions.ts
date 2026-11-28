import {createAction, props} from '@ngrx/store';
import {Board} from '../../types/board.type';
import {CreateBoard} from '../../types/create-board.type';
import {UpdateBoard} from '../../types/update-board.type';

/**
 * Загрузка досок
 */
export const loadBoards = createAction('[Boards] Load Boards');

/**
 * Успешная загрузка досок
 */
export const loadBoardsSuccess = createAction(
  '[Boards] Load Boards Success',
  props<{ boards: Board[] }>()
);

/**
 * Ошибка при загрузке досок
 */
export const loadBoardsFailure = createAction(
  '[Boards] Load Boards Failure',
  props<{ error: any }>()
);

/**
 * Загрузка одной доски по id
 */
export const loadBoardById = createAction(
  '[Boards] Load Board By Id',
  props<{ boardId: number }>()
);

/**
 * Успешная загрузка одной доски
 */
export const loadBoardByIdSuccess = createAction(
  '[Boards] Load Board By Id Success',
  props<{ board: Board }>()
);

/**
 * Ошибка при загрузке доски
 */
export const loadBoardByIdFailure = createAction(
  '[Boards] Load Board By Id Failure',
  props<{ error: any }>()
);

/**
 * Создание новой доски
 */
export const createBoard = createAction(
  '[Boards] Create Board',
  props<{ data: CreateBoard }>()
);

/**
 * Успешное создание доски
 */
export const createBoardSuccess = createAction(
  '[Boards] Create Board Success',
  props<{ board: Board }>()
);

/**
 * Ошибка при создании доски
 */
export const createBoardFailure = createAction(
  '[Boards] Create Board Failure',
  props<{ error: any }>()
);

/**
 * Обновление доски
 */
export const updateBoard = createAction(
  '[Boards] Update Board',
  props<{ boardId: number; data: UpdateBoard }>()
);

/**
 * Успешное обновление доски
 */
export const updateBoardSuccess = createAction(
  '[Boards] Update Board Success',
  props<{ board: Board }>()
);

/**
 * Ошибка при обновлении доски
 */
export const updateBoardFailure = createAction(
  '[Boards] Update Board Failure',
  props<{ error: any }>()
);

/**
 * Архивация доски
 */
export const archiveBoard = createAction(
  '[Boards] Archive Board',
  props<{ boardId: number }>()
);

/**
 * Успешная архивация доски
 */
export const archiveBoardSuccess = createAction(
  '[Boards] Archive Board Success',
  props<{ boardId: number }>()
);

/**
 * Ошибка при архивировании доски
 */
export const archiveBoardFailure = createAction(
  '[Boards] Archive Board Failure',
  props<{ error: any }>()
);

/**
 * Загрузка архивных досок
 */
export const loadArchivedBoards = createAction(
  '[Boards] Load Archived Boards'
);

/**
 * Успешная загрузка архивных досок
 */
export const loadArchivedBoardsSuccess = createAction(
  '[Boards] Load Archived Boards Success',
  props<{ archivedBoards: Board[] }>()
);

/**
 * Ошибка при загрузке архивных досок
 */
export const loadArchivedBoardsFailure = createAction(
  '[Boards] Load Archived Boards Failure',
  props<{ error: any }>()
);

/**
 * Восстановление доски из архива
 */
export const restoreBoard = createAction(
  '[Boards] Restore Board',
  props<{ id: number }>()
);

/**
 * Успешное восстановление доски
 */
export const restoreBoardSuccess = createAction(
  '[Boards] Restore Board Success',
  props<{ board: Board }>()
);

/**
 * Ошибка при восстановлении доски
 */
export const restoreBoardFailure = createAction(
  '[Boards] Restore Board Failure',
  props<{ error: any }>()
);

/**
 * Удаление доски навсегда
 */
export const deleteBoard = createAction(
  '[Boards] Delete Board',
  props<{ id: number }>()
);

/**
 * Успешное удаление доски
 */
export const deleteBoardSuccess = createAction(
  '[Boards] Delete Board Success',
  props<{ id: number }>()
);

/**
 * Ошибка при удалении доски
 */
export const deleteBoardFailure = createAction(
  '[Boards] Delete Board Failure',
  props<{ error: any }>()
);
