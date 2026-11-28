import {createReducer, on} from '@ngrx/store';
import {TimeInterval, TimeTracking} from '../../types/time-tracking.type';
import {
  loadAllTimeTrackingsSuccess,
  loadTotalTimeByBoardFailure,
  loadTotalTimeByBoardSuccess,
  loadTotalTimeByUser,
  loadTotalTimeByUserFailure,
  loadTotalTimeByUserSuccess,
  loadUserTimeTrackingFailure,
  loadUserTimeTrackingSuccess
} from './time-tracking.actions';

// Ключ стора
export const timeTrackingFeatureKey = 'timeTracking';

// Тип состояния
export interface TimeTrackingState {
  entities: TimeTracking[];
  totalTimeByCard: Record<number, { hours: number; minutes: number }>;
  userTimeTrackings: TimeTracking[];
  totalTimeByUser: Record<number, { hours: number; minutes: number }>;
  loading: boolean;
  error: any;
}

// Начальное состояние
export const initialState: TimeTrackingState = {
  entities: [],
  totalTimeByCard: {},
  userTimeTrackings: [],
  totalTimeByUser: {},
  loading: false,
  error: null,
};

// Редьюсер
export const timeTrackingReducer = createReducer(
  initialState,

  on(loadTotalTimeByBoardSuccess, (state, {data}) => {
    const totalTimeByCard = data.reduce((acc, item) => {
      acc[item.boardCardId] = item.totalTime;
      return acc;
    }, {} as Record<number, { hours: number; minutes: number }>);

    return {
      ...state,
      totalTimeByCard,
      loading: false,
      error: null
    };
  }),

  on(loadTotalTimeByBoardFailure, (state, {error}) => ({
    ...state,
    loading: false,
    error
  })),

  on(loadUserTimeTrackingSuccess, (state, {data}) => ({
    ...state,
    userTimeTrackings: data,
    loading: false,
    error: null
  })),

  on(loadUserTimeTrackingFailure, (state, {error}) => ({
    ...state,
    loading: false,
    error
  })),

  on(loadTotalTimeByUser, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(loadTotalTimeByUserSuccess, (state, {data}) => {
    const mapped: Record<number, { hours: number; minutes: number }> = {};

    data.forEach(item => {
      mapped[item.boardCardId] = item.totalTime;
    });

    return {
      ...state,
      totalTimeByUser: mapped,
      loading: false
    };
  }),

  on(loadTotalTimeByUserFailure, (state, {error}) => ({
    ...state,
    loading: false,
    error
  })),

  on(loadTotalTimeByUserSuccess, (state, {data}) => {
    const mapped: Record<number, TimeInterval> = {};

    data.forEach(item => {
      mapped[item.boardCardId] = item.totalTime;
    });

    return {
      ...state,
      totalTimeByUser: mapped,
      loading: false
    };
  }),

  on(loadAllTimeTrackingsSuccess, (state, { data }) => ({
    ...state,
    userTimeTrackings: data,
    loading: false,
    error: null,
  })),
);
