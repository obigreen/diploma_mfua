import {createFeatureSelector, createSelector} from '@ngrx/store';
import {InviteLinkState} from './invite-link.reducer';

export const selectInviteLinkState = createFeatureSelector<InviteLinkState>('inviteLink');

export const selectInviteLink = createSelector(
  selectInviteLinkState,
  (state) => state.inviteLink
);

export const selectInviteLinkLoading = createSelector(
  selectInviteLinkState,
  (state) => state.loading
);
