import * as AuthActions from './auth.actions';
import {createReducer, on} from '@ngrx/store';
import {UserInfo} from '../../types/user-info.type';

export interface AuthState {
  user: UserInfo | null;
  loading: boolean;
  error: string | null;
  isLogged: boolean;
  redirectAfterLogin: boolean;
}

export const initialAuthState: AuthState = {
  user: null,
  loading: false,
  error: null,
  isLogged: false,
  redirectAfterLogin: false
};

export const authReducer = createReducer(
  initialAuthState,
  on(AuthActions.loadUserProfile, (state) => ({ ...state, loading: true })),
  on(AuthActions.loadUserProfileSuccess, (state, { user }) => ({
    ...state,
    user,
    isLoggedIn: true,
    loading: false,
    error: null
  })),
  on(AuthActions.loadUserProfileFailure, (state, { error }) => ({
    ...state,
    user: null,
    isLoggedIn: false,
    loading: false,
    error
  })),
  on(AuthActions.login, (state) => ({
    ...state,
    isLoggingIn: true,
    error: null
  })),
  on(AuthActions.loginSuccess, (state, { accessToken, redirect }) => ({
    ...state,
    accessToken,
    redirectAfterLogin: redirect,
  })),
  on(AuthActions.logoutSuccess, () => initialAuthState),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state,
    isLoggingIn: false,
    error
  })),
  on(AuthActions.clearRedirectAfterLogin, (state) => ({
    ...state,
    redirectAfterLogin: false
  })),
);
