import * as CardMembersActions from './card-members.actions';
import {EntityState} from '@ngrx/entity';
import {CardMember} from '../../types/card-member.type';
import {cardMembersAdapter} from './card-members.adapter';
import {createReducer, on} from '@ngrx/store';
import * as AuthActions from '../auth/auth.actions';

export interface CardMembersState extends EntityState<CardMember> {
  loading: boolean;
  error: string | null;
}

export const initialCardMembersState: CardMembersState = cardMembersAdapter.getInitialState({
  loading: false,
  error: null,
});

export const cardMembersReducer = createReducer(
  initialCardMembersState,

  on(CardMembersActions.loadCardMembers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),

  on(CardMembersActions.loadCardMembersSuccess, (state, { cardMembers }) =>
    cardMembersAdapter.setAll(cardMembers, {
      ...state,
      loading: false,
      error: null,
    })
  ),

  on(CardMembersActions.loadCardMembersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  on(CardMembersActions.addCardMemberSuccess, (state, { member }) =>
    cardMembersAdapter.addOne(member, state)
  ),

  on(CardMembersActions.removeCardMemberSuccess, (state, { cardId, userId }) => {
    const idToRemove = Object.values(state.entities).find(
      (m) => m?.boardCardId === cardId && m?.memberId === userId
    )?.id;

    return idToRemove ? cardMembersAdapter.removeOne(idToRemove, state) : state;
  }),
  on(AuthActions.logoutSuccess, () => initialCardMembersState)
);
