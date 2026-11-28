import {createAction, props} from '@ngrx/store';
import {UpdateUser} from '../../types/update-user.type';
import {User} from '../../types/user.type';
import {CreateUser} from '../../types/create-user.type';

export const loadAllUsers = createAction('[User] Load All Users');

export const loadAllUsersSuccess = createAction(
  '[User] Load All Users Success',
  props<{ users: User[] }>()
);

export const loadAllUsersFailure = createAction(
  '[User] Load All Users Failure',
  props<{ error: any }>()
);

export const createUser = createAction(
  '[User] Create User',
  props<{ user: CreateUser }>()
);

export const createUserSuccess = createAction(
  '[User] Create User Success',
  props<{ user: User }>()
);

export const createUserFailure = createAction(
  '[User] Create User Failure',
  props<{ error: any }>()
);

export const deleteUser = createAction(
  '[User] Delete User',
  props<{ id: number }>()
);

export const deleteUserSuccess = createAction(
  '[User] Delete User Success',
  props<{ id: number }>()
);

export const deleteUserFailure = createAction(
  '[User] Delete User Failure',
  props<{ error: any }>()
);

/**
 * Обновление профиля пользователя
 */
export const updateUser = createAction(
  '[User] Update User',
  props<{ id: number, data: UpdateUser }>()
);

/**
 * Успешное обновление профиля пользователя
 */
export const updateUserSuccess = createAction(
  '[User] Update User Success',
  props<{ user: User }>()
);

/**
 * Ошибка при обновлении профиля пользователя
 */
export const updateUserFailure = createAction(
  '[User] Update User Failure',
  props<{ error: any }>()
);

export const updateUserRole = createAction(
  '[User] Update User Role',
  props<{ userId: number; roleId: number }>()
);

export const updateUserRoleSuccess = createAction(
  '[User] Update User Role Success',
  props<{ userId: number; roleName: string }>()
);

export const updateUserRoleFailure = createAction(
  '[User] Update User Role Failure',
  props<{ error: any }>()
);

