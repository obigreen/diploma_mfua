import {createReducer, on} from '@ngrx/store';
import * as InviteLinkActions from './invite-link.actions';
import * as AuthActions from '../auth/auth.actions';

export interface InviteLinkState {
  inviteLink: string | null;
  loading: boolean;
  error: any;
}

export const initialInviteLinkState: InviteLinkState = {
  inviteLink: null,
  loading: false,
  error: null,
};

export const inviteLinkReducer = createReducer(
  initialInviteLinkState,
  on(InviteLinkActions.loadInviteLink, state => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(InviteLinkActions.loadInviteLinkSuccess, (state, { inviteLink }) => ({
    ...state,
    inviteLink,
    loading: false,
  })),
  on(InviteLinkActions.loadInviteLinkFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),
  on(InviteLinkActions.generateInviteLinkSuccess, (state, { inviteLink }) => ({
    ...state,
    inviteLink,
    loading: false,
    error: null,
  })),
  on(InviteLinkActions.generateInviteLinkFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false,
  })),
  on(InviteLinkActions.deleteInviteLinkSuccess, (state) => ({
    ...state,
    inviteLink: null,
    error: null,
  })),
  on(InviteLinkActions.deleteInviteLinkFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(AuthActions.logoutSuccess, () => initialInviteLinkState)
);
