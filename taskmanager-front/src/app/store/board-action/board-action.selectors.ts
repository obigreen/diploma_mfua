import { createFeatureSelector, createSelector } from '@ngrx/store';
import { boardActionFeatureKey, BoardActionState } from './board-action.reducer';

export const selectBoardActionState = createFeatureSelector<BoardActionState>(boardActionFeatureKey);

export const selectBoardActions = createSelector(
  selectBoardActionState,
  (state) => state.actions
);

export const selectBoardActionsLoading = createSelector(
  selectBoardActionState,
  (state) => state.loading
);

export const selectSortedBoardActionsByCard = (boardCardId: number) =>
  createSelector(
    selectBoardActionState,
    (state) => {
      return [...state.actions]
        .filter(action => action.boardCardId === boardCardId)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  );
