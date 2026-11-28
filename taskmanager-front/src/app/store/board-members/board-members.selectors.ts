import {BoardMembersState} from './board-members.reducer';
import {createFeatureSelector, createSelector} from '@ngrx/store';
import {boardMembersAdapter} from './board-members.adapter';
import {BoardMember} from '../../types/board-member.type';

export const selectBoardMembersState = createFeatureSelector<BoardMembersState>('boardMembers');
const { selectAll } = boardMembersAdapter.getSelectors(selectBoardMembersState);

export const selectAllBoardMembers = selectAll;

export const selectBoardMembersLoading = createSelector(
    selectBoardMembersState,
    (state) => state.loading
);

export const selectBoardMembersLoaded = createSelector(
  selectBoardMembersState,
  (state) => state.boardMembersLoaded
);

export const selectSortedBoardMembers = (ownerId: number | undefined) =>
  createSelector(selectAllBoardMembers, (members: BoardMember[]) => {
    return [...members].sort((a, b) => {
      if (a.memberId === ownerId) return -1;
      if (b.memberId === ownerId) return 1;
      return new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime();
    });
  });

export const selectBoardOwner = (ownerId: number | undefined) =>
  createSelector(selectAllBoardMembers, (members: BoardMember[]) =>
    members.find(member => member.memberId === ownerId) || null
  );
