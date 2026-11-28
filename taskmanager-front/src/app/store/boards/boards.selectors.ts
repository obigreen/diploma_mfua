import {createFeatureSelector, createSelector} from '@ngrx/store';
import {boardsAdapter} from './boards.adapter';
import {BoardsState} from './boards.reducer';

export const selectBoardsState = createFeatureSelector<BoardsState>('boards');

const { selectAll, selectEntities } = boardsAdapter.getSelectors(selectBoardsState);

/**
 * Селектор всех досок
 */
export const selectAllBoards = selectAll;

/**
 * Селектор загрузки
 */
export const selectBoardsLoading = createSelector(
  selectBoardsState,
  (state) => state.loading
);

export const selectSelectedBoard = createSelector(
  selectBoardsState,
  (state) => state.selectedBoard
);

export const selectArchivedBoards = createSelector(
  selectBoardsState,
  (state: BoardsState) => state.archivedBoards
);

export const selectArchivedBoardsLoading = createSelector(
  selectBoardsState,
  (state: BoardsState) => state.archivedBoardsLoading
);
