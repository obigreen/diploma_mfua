import {createReducer, on} from '@ngrx/store';
import {EntityState} from '@ngrx/entity';
import {Board} from '../../types/board.type';
import {boardsAdapter} from './boards.adapter';
import * as BoardsActions from './boards.actions';
import * as AuthActions from '../auth/auth.actions';

export interface BoardsState extends EntityState<Board> {
  loading: boolean;
  error: string | null;
  selectedBoard: Board | null;
  selectedBoardLoading: boolean;
  selectedBoardError: string | null;
  archivedBoards: Board[];
  archivedBoardsLoading: boolean;
  archivedBoardsError: string | null;
}

export const initialBoardsState: BoardsState = boardsAdapter.getInitialState({
  loading: false,
  error: null,
  selectedBoard: null,
  selectedBoardLoading: false,
  selectedBoardError: null,
  archivedBoards: [],
  archivedBoardsLoading: false,
  archivedBoardsError: null
});

export const boardsReducer = createReducer(
  initialBoardsState,

  on(BoardsActions.loadBoards, (state) => ({...state, loading: true})),
  on(BoardsActions.loadBoardsSuccess, (state, {boards}) =>
    boardsAdapter.setAll(boards, {...state, loading: false, error: null})
  ),
  on(BoardsActions.loadBoardsFailure, (state, {error}) => ({
    ...state,
    loading: false,
    error
  })),

  on(BoardsActions.loadBoardById, (state) => ({
    ...state,
    selectedBoardLoading: true,
    selectedBoardError: null,
  })),

  on(BoardsActions.loadBoardByIdSuccess, (state, {board}) => ({
    ...state,
    selectedBoard: board,
    selectedBoardLoading: false,
    selectedBoardError: null,
  })),

  on(BoardsActions.loadBoardByIdFailure, (state, {error}) => ({
    ...state,
    selectedBoardLoading: false,
    selectedBoardError: error,
  })),

  on(BoardsActions.createBoardSuccess, (state, {board}) =>
    boardsAdapter.addOne(board, {...state})
  ),

  on(BoardsActions.createBoardFailure, (state, {error}) => ({
    ...state,
    error
  })),

  on(BoardsActions.updateBoardSuccess, (state, {board}) =>
    boardsAdapter.updateOne(
      {id: board.id, changes: board},
      {...state}
    )
  ),

  on(BoardsActions.updateBoardFailure, (state, {error}) => ({
    ...state,
    error
  })),

  on(BoardsActions.archiveBoardSuccess, (state, {boardId}) =>
    boardsAdapter.removeOne(boardId, {
      ...state,
      loading: false,
      error: null
    })
  ),
  on(BoardsActions.archiveBoardFailure, (state, {error}) => ({
    ...state,
    error
  })),

  on(BoardsActions.loadArchivedBoards, (state) => ({
    ...state,
    archivedBoardsLoading: true,
    archivedBoardsError: null
  })),

  on(BoardsActions.loadArchivedBoardsSuccess, (state, {archivedBoards}) => ({
    ...state,
    archivedBoards,
    archivedBoardsLoading: false,
    archivedBoardsError: null
  })),

  on(BoardsActions.loadArchivedBoardsFailure, (state, {error}) => ({
    ...state,
    archivedBoardsLoading: false,
    archivedBoardsError: error
  })),

  on(BoardsActions.restoreBoardSuccess, (state, {board}) => ({
    ...boardsAdapter.upsertOne(board, {
      ...state,
      archivedBoards: state.archivedBoards.filter(b => b.id !== board.id)
    })
  })),

  on(BoardsActions.restoreBoardFailure, (state, {error}) => ({
    ...state,
    error
  })),

  on(BoardsActions.deleteBoardSuccess, (state, {id}) => ({
    ...boardsAdapter.removeOne(id, {
      ...state,
      archivedBoards: state.archivedBoards.filter(board => board.id !== id)
    })
  })),

  on(BoardsActions.deleteBoardFailure, (state, {error}) => ({
    ...state,
    error
  })),
  on(AuthActions.logoutSuccess, () => initialBoardsState)
);
