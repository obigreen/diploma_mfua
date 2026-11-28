import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectUser = createSelector(
  selectAuthState,
  (state) => state.user
);

export const selectUserRole = createSelector(
  selectUser,
  (user) => user?.roleName
);

export const selectIsLoggedIn = createSelector(
  selectUser,
  (user) => !!user
);

export const selectIsSuperAdmin = createSelector(
  selectUserRole,
  (role) => role === 'super-admin'
);

export const selectIsAdmin = createSelector(
  selectUserRole,
  (role) => role === 'admin'
);

export const selectIsUser = createSelector(
  selectUserRole,
  (role) => role === 'user'
);

export const selectRedirectAfterLogin = createSelector(
  selectAuthState,
  (state) => state.redirectAfterLogin
);

export const selectIsUserProfileLoaded = createSelector(
  selectAuthState,
  (state) => !!state.user || !!state.error
);

