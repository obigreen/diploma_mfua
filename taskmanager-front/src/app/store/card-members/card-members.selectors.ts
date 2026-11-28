import {cardMembersAdapter} from './card-members.adapter';
import {createFeatureSelector, createSelector} from '@ngrx/store';
import {CardMembersState} from './card-members.reducer';

export const selectCardMembersState = createFeatureSelector<CardMembersState>('cardMembers');

const { selectAll } = cardMembersAdapter.getSelectors(selectCardMembersState);

export const selectAllCardMembers = selectAll;


export const selectMemberIdsByCardId = (boardCardId: number) =>
  createSelector(
    selectAllCardMembers,
    (members) =>
      members
        .filter((member) => member.boardCardId === boardCardId)
        .map((member) => member.memberId)
  );
