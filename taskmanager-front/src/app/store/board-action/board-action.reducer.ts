import { createReducer, on } from '@ngrx/store';
import * as Actions from './board-action.actions';
import {BoardAction} from '../../types/board-action.type';

export interface BoardActionState {
  actions: BoardAction[];
  loading: boolean;
  error: any;
}

export const boardActionFeatureKey = 'boardActions';

export const initialState: BoardActionState = {
  actions: [],
  loading: false,
  error: null
};

export const boardActionReducer = createReducer(
  initialState,

  on(Actions.loadBoardActions, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(Actions.loadBoardActionsSuccess, (state, { data }) => ({
    ...state,
    actions: data,
    loading: false
  })),

  on(Actions.loadBoardActionsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
);
