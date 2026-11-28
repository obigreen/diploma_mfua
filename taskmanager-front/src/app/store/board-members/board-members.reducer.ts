import {EntityState} from "@ngrx/entity";
import { BoardMember } from "../../types/board-member.type";
import {createReducer, on} from '@ngrx/store';
import * as BoardMembersActions from './board-members.actions';
import {boardMembersAdapter} from './board-members.adapter';

export interface BoardMembersState extends EntityState<BoardMember> {
  loading: boolean;
  error: any;
  boardMembersLoaded: boolean;
}

export const initialBoardMembersState: BoardMembersState = boardMembersAdapter.getInitialState({
  loading: false,
  error: null,
  boardMembersLoaded: false
});

export const boardMembersReducer = createReducer(
  initialBoardMembersState,
  on(BoardMembersActions.loadBoardMembers, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(BoardMembersActions.loadBoardMembersSuccess, (state, { members }) =>
    boardMembersAdapter.setAll(members, { ...state, loading: false, boardMembersLoaded: true })
  ),
  on(BoardMembersActions.loadBoardMembersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(BoardMembersActions.deleteBoardMemberSuccess, (state, { memberId }) =>
    boardMembersAdapter.removeOne(memberId, state)
  ),
);
