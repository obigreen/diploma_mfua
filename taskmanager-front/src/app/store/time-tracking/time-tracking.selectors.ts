import {createFeatureSelector, createSelector} from '@ngrx/store';
import {timeTrackingFeatureKey, TimeTrackingState} from './time-tracking.reducer';

// Получаем весь фичер-стор
export const selectTimeTrackingState = createFeatureSelector<TimeTrackingState>(timeTrackingFeatureKey);

// Селектор для общей мапы времени по карточкам
export const selectTotalTimeByCard = createSelector(
  selectTimeTrackingState,
  (state) => state.totalTimeByCard
);

// Селектор для получения времени по конкретной карточке
export const selectTotalTimeForCard = (cardId: number) =>
  createSelector(selectTotalTimeByCard, (totalTimeMap) => totalTimeMap[cardId]);

// Селекторы для загрузки и ошибок
export const selectTimeTrackingLoading = createSelector(
  selectTimeTrackingState,
  (state) => state.loading
);

export const selectTimeTrackingError = createSelector(
  selectTimeTrackingState,
  (state) => state.error
);

export const selectUserTimeTrackingEntities = createSelector(
  selectTimeTrackingState,
  (state) => state.entities
);

export const selectUserTimeTrackingByCardAndUser = (cardId: number, userId: number) =>
  createSelector(selectUserTimeTrackingEntities, (list) =>
    list.find(t => t.boardCardId === cardId && t.userId === userId)
  );

export const selectAllUserTimeTrackingByCard = (cardId: number) =>
  createSelector(selectUserTimeTrackingEntities, (list) =>
    list.filter(t => t.boardCardId === cardId)
  );

export const selectUserTimeTrackings = createSelector(
  selectTimeTrackingState,
  (state) => state.userTimeTrackings
);

export const selectUserTimeTrackingsByCard = (cardId: number) =>
  createSelector(selectUserTimeTrackings, (trackings) =>
    [...trackings]
      .filter(t => t.boardCardId === cardId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  );

export const selectUserTimeTrackingsByUser = (userId: number) =>
  createSelector(selectUserTimeTrackings, (trackings) =>
    trackings.filter(t => t.userId === userId)
  );

export const selectTotalTimeByUser = createSelector(
  selectTimeTrackingState,
  (state) => state.totalTimeByUser
);

export const selectTotalTimeByUserForCard = (cardId: number) =>
  createSelector(selectTotalTimeByUser, (totalTimeMap) => totalTimeMap[cardId] ?? '00:00:00');

export const selectUserTimeTrackingForUser = (userId: number) =>
  createSelector(selectUserTimeTrackings, (trackings) =>
    trackings.filter(t => t.userId === userId)
  );

export const selectAllTimeTrackings = createSelector(
  selectTimeTrackingState,
  (state) => state.userTimeTrackings
);


