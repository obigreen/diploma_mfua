import {createAction, props} from '@ngrx/store';
import {TimeTracking, TotalTimeTracking} from '../../types/time-tracking.type';

export const loadAllTimeTrackings = createAction(
  '[TimeTracking] Load All TimeTrackings'
);

export const loadAllTimeTrackingsSuccess = createAction(
  '[TimeTracking] Load All TimeTrackings Success',
  props<{ data: TimeTracking[] }>()
);

export const loadAllTimeTrackingsFailure = createAction(
  '[TimeTracking] Load All TimeTrackings Failure',
  props<{ error: any }>()
);

export const loadTotalTimeByBoard = createAction(
  '[TimeTracking] Load Total Time By Board',
  props<{ boardId: number }>()
);

export const loadTotalTimeByBoardSuccess = createAction(
  '[TimeTracking] Load Total Time By Board Success',
  props<{ data: TotalTimeTracking[] }>()
);

export const loadTotalTimeByBoardFailure = createAction(
  '[TimeTracking] Load Total Time By Board Failure',
  props<{ error: any }>()
);

export const loadUserTimeTracking = createAction(
  '[UserTimeTracking] Load By Board + User',
  props<{ boardId: number }>()
);

export const loadUserTimeTrackingSuccess = createAction(
  '[UserTimeTracking] Load By Board + User Success',
  props<{ data: TimeTracking[] }>()
);

export const loadUserTimeTrackingFailure = createAction(
  '[UserTimeTracking] Load By Board + User Failure',
  props<{ error: any }>()
);

export const loadTotalTimeByUser = createAction(
  '[TimeTracking] Load Total Time By User',
  props<{ boardId: number }>()
);

export const loadTotalTimeByUserSuccess = createAction(
  '[TimeTracking] Load Total Time By User Success',
  props<{ data: TotalTimeTracking[] }>()
);

export const loadTotalTimeByUserFailure = createAction(
  '[TimeTracking] Load Total Time By User Failure',
  props<{ error: any }>()
);

export const addTimeTracking = createAction(
  '[TimeTracking] Add',
  props<{
    boardId: number;
    boardCardId: number;
    totalTime: string;
    date: string;
  }>()
);

export const addTimeTrackingSuccess = createAction(
  '[TimeTracking] Add Success',
  props<{ boardId: number }>()
);

export const addTimeTrackingFailure = createAction(
  '[TimeTracking] Add Failure',
  props<{ error: any }>()
);

export const updateTimeTracking = createAction(
  '[TimeTracking] Update',
  props<{
    id: number;
    totalTime: string;
    date: string;
    boardId: number;
  }>()
);

export const updateTimeTrackingSuccess = createAction(
  '[TimeTracking] Update Success',
  props<{ boardId: number }>()
);

export const updateTimeTrackingFailure = createAction(
  '[TimeTracking] Update Failure',
  props<{ error: any }>()
);

export const deleteTimeTracking = createAction(
  '[TimeTracking] Delete',
  props<{ id: number; boardId: number }>() // передаём и boardId для последующей перезагрузки
);

export const deleteTimeTrackingSuccess = createAction(
  '[TimeTracking] Delete Success',
  props<{ boardId: number }>()
);

export const deleteTimeTrackingFailure = createAction(
  '[TimeTracking] Delete Failure',
  props<{ error: any }>()
);
