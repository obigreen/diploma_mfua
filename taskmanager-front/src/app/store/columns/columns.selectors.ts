import {createFeatureSelector, createSelector} from '@ngrx/store';
import {columnsAdapter} from './columns.adapter';
import {EntityState} from '@ngrx/entity';
import {Column} from '../../types/column.type';

export interface ColumnsState extends EntityState<Column> {
  loading: boolean;
  error: string | null;
  archivedColumns: Column[];
}

export const selectColumnsState = createFeatureSelector<ColumnsState>('columns');

const {selectAll} = columnsAdapter.getSelectors(selectColumnsState);

/**
 * Все колонки
 */
export const selectAllColumns = selectAll;

/**
 * Колонки по boardId
 */
export const selectColumnsByBoardId = (boardId: number) =>
  createSelector(selectAllColumns, (columns) =>
    columns
      .filter(column => column.boardId === boardId && !column.deletedAt)
      .sort((a, b) => a.order - b.order)
  );

/**
 * Селектор для получения всех архивных колонок.
 */
export const selectArchivedColumns = createSelector(
  selectColumnsState,
  (state: ColumnsState): Column[] => state.archivedColumns
);
