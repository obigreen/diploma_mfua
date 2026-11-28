import {createAction, props} from '@ngrx/store';
import {Column} from '../../types/column.type';
import {CreateColumn} from '../../types/create-column.type';
import {UpdateColumn} from '../../types/update-column.type';

/**
 * Загрузка колонок доски
 */
export const loadColumns = createAction(
  '[Columns] Load Columns',
  props<{ boardId: number }>()
);

/**
 * Успешная загрузка колонок
 */
export const loadColumnsSuccess = createAction(
  '[Columns] Load Columns Success',
  props<{ columns: Column[] }>()
);

/**
 * Ошибка при загрузке колонок
 */
export const loadColumnsFailure = createAction(
  '[Columns] Load Columns Failure',
  props<{ error: any }>()
);

/**
 * Загрузка колонок доски из архива
 */
export const loadArchivedColumns = createAction(
  '[Columns] Load Archived Columns',
  props<{ boardId: number }>()
);

/**
 * Успешная загрузка колонок из архива
 */
export const loadArchivedColumnsSuccess = createAction(
  '[Columns] Load Archived Columns Success',
  props<{ columns: Column[] }>()
);

/**
 * Ошибка при загрузке колонок из архива
 */
export const loadArchivedColumnsFailure = createAction(
  '[Columns] Load Archived Columns Failure',
  props<{ error: any }>()
);

/**
 * Создание новой колонки
 */
export const createColumn = createAction(
  '[Columns] Create Column',
  props<{ data: CreateColumn }>()
);

/**
 * Успешное создание колонки
 */
export const createColumnSuccess = createAction(
  '[Columns] Create Column Success',
  props<{ column: Column }>()
);

/**
 * Ошибка при создании колонки
 */
export const createColumnFailure = createAction(
  '[Columns] Create Column Failure',
  props<{ error: any }>()
);

/**
 * Инициирует обновление колонки.
 */
export const updateColumn = createAction(
  '[Columns] Update Column',
  props<{ id: number; data: UpdateColumn }>()
);

/**
 * Успешное обновление колонки.
 */
export const updateColumnSuccess = createAction(
  '[Columns] Update Column Success',
  props<{ column: Column }>()
);

/**
 * Ошибка при обновлении колонки.
 */
export const updateColumnFailure = createAction(
  '[Columns] Update Column Failure',
  props<{ error: any }>()
);

/**
 * Инициирует процесс архивирования колонки.
 */
export const archiveColumn = createAction(
  '[Columns] Archive Column',
  props<{ id: number }>()
);

/**
 * Срабатывает при успешном архивировании колонки.
 */
export const archiveColumnSuccess = createAction(
  '[Columns] Archive Column Success',
  props<{ column: Column }>()
);

/**
 * Срабатывает при ошибке архивирования колонки.
 */
export const archiveColumnFailure = createAction(
  '[Columns] Archive Column Failure',
  props<{ error: any }>()
);

/**
 * Инициирует восстановление колонки из архива.
 */
export const restoreColumn = createAction(
    '[Columns] Restore Column',
    props<{ columnId: number }>()
);

/**
 * Успешное восстановление колонки.
 */
export const restoreColumnSuccess = createAction(
    '[Columns] Restore Column Success',
    props<{ column: Column }>()
);

/**
 * Ошибка при восстановлении колонки.
 */
export const restoreColumnFailure = createAction(
    '[Columns] Restore Column Failure',
    props<{ error: any }>()
);

/**
 * Инициирует удаление колонки.
 */
export const deleteColumn = createAction(
    '[Columns] Delete Column',
    props<{ columnId: number }>()
);

/**
 * Успешное удаление колонки.
 */
export const deleteColumnSuccess = createAction(
    '[Columns] Delete Column Success',
    props<{ columnId: number }>()
);

/**
 * Ошибка при удалении колонки.
 */
export const deleteColumnFailure = createAction(
    '[Columns] Delete Column Failure',
    props<{ error: any }>()
);
