import {createAction, props} from '@ngrx/store';
import {DefaultResponse} from '../../types/default-response.type';
import {UserInfo} from '../../types/user-info.type';

/**
 * Загрузка профиля пользователя
 */
export const loadUserProfile = createAction('[Auth] Load User Profile');

/**
 * Успешная загрузка профиля
 */
export const loadUserProfileSuccess = createAction(
  '[Auth] Load User Profile Success',
  props<{ user: UserInfo }>()
);

/**
 * Ошибка при загрузке профиля
 */
export const loadUserProfileFailure = createAction(
  '[Auth] Load User Profile Failure',
  props<{ error: DefaultResponse | any }>()
);

export const login = createAction(
  '[Auth] Login',
  props<{ usernameOrEmail: string; password: string }>()
);

export const loginSuccess = createAction(
  '[Auth] Login Success',
  props<{ accessToken: string; redirect: boolean }>()
);

export const loginFailure = createAction(
  '[Auth] Login Failure',
  props<{ error: any }>()
);

export const logout = createAction('[Auth] Logout');

export const logoutSuccess = createAction('[Auth] Logout Success');

export const logoutFailure = createAction(
  '[Auth] Logout Failure',
  props<{ error: any }>()
);

export const clearRedirectAfterLogin = createAction('[Auth] Clear Redirect After Login');
