import {createReducer, on} from '@ngrx/store';
import * as UserActions from './user.actions';
import {User} from '../../types/user.type';
import * as AuthActions from '../auth/auth.actions';

export interface UserState {
  users: User[];
  user: User | null;
  loading: boolean;
  error: string | null;
}

export const initialUserState: UserState = {
  users: [],
  user: null,
  loading: false,
  error: null,
};

export const userReducer = createReducer(
  initialUserState,

  on(UserActions.loadAllUsers, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(UserActions.loadAllUsersSuccess, (state, {users}) => ({
    ...state,
    users: [...users].sort((a, b) => {
      const lastNameA = a.lastName?.toLowerCase() || '';
      const lastNameB = b.lastName?.toLowerCase() || '';
      if (lastNameA < lastNameB) return -1;
      if (lastNameA > lastNameB) return 1;

      const firstNameA = a.firstName?.toLowerCase() || '';
      const firstNameB = b.firstName?.toLowerCase() || '';
      return firstNameA.localeCompare(firstNameB);
    }),
    loading: false
  })),
  on(UserActions.loadAllUsersFailure, (state, {error}) => ({
    ...state,
    error,
    loading: false
  })),
  on(UserActions.createUserSuccess, (state, {user}) => ({
    ...state,
    users: [...state.users, user]
  })),
  on(UserActions.updateUser, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(UserActions.updateUserSuccess, (state, {user}) => ({
    ...state,
    users: state.users.map(u => u.id === user.id ? user : u)
  })),
  on(UserActions.updateUserFailure, (state, {error}) => ({
    ...state,
    loading: false,
    error,
  })),
  on(UserActions.deleteUserSuccess, (state, {id}) => ({
    ...state,
    users: state.users.filter(u => u.id !== id)
  })),
  on(UserActions.updateUserRoleSuccess, (state, {userId, roleName}) => ({
    ...state,
    users: state.users.map((user) =>
      user.id === userId ? {...user, roleName} : user
    )
  })),
  on(AuthActions.logoutSuccess, () => initialUserState)
);
