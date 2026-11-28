import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as UserActions from './user.actions';
import {catchError, map, mergeMap, of, tap} from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import {UserService} from '../../shared/services/user.service';
import {DefaultResponse} from '../../types/default-response.type';
import {User} from '../../types/user.type';

@Injectable()
export class UserEffects {
  loadAllUsers$;
  updateUser$;
  createUser$;
  deleteUser$;
  updateUserRole$;

  constructor(
    private actions$: Actions,
    private userService: UserService,
    private toastr: ToastrService
  ) {
    this.loadAllUsers$ = createEffect(() =>
      this.actions$.pipe(
        ofType(UserActions.loadAllUsers),
        mergeMap(() =>
          this.userService.getAllUsers().pipe(
            map(users => UserActions.loadAllUsersSuccess({ users })),
            catchError(error => of(UserActions.loadAllUsersFailure({ error })))
          )
        )
      )
    );

    this.createUser$ = createEffect(() =>
      this.actions$.pipe(
        ofType(UserActions.createUser),
        mergeMap(({ user }) =>
          this.userService.createUser(user).pipe(
            map((response: User | DefaultResponse) => {
              if ('id' in response) {
                this.toastr.success('Пользователь успешно создан');
                return UserActions.createUserSuccess({ user: response });
              } else {
                this.toastr.success('Произошла ошибка при создании пользователя. Обратитесь в поддержку');
                return UserActions.updateUserFailure({ error: response });
              }
            }),
            catchError((error) => of(UserActions.createUserFailure({ error })))
          )
        )
      )
    );

    this.updateUser$ = createEffect(() =>
      this.actions$.pipe(
        ofType(UserActions.updateUser),
        mergeMap(({ id, data }) =>
          this.userService.updateUser(id, data).pipe(
            map((response: User | DefaultResponse) => {
              if ('id' in response) {
                this.toastr.success('Данные профиля успешно обновлены');
                return UserActions.updateUserSuccess({ user: { ...response } });
              } else {
                return UserActions.updateUserFailure({ error: response });
              }
            }),
            catchError((error) => {
              this.toastr.error('Ошибка при обновлении профиля');
              return of(UserActions.updateUserFailure({ error }));
            })
          )
        )
      )
    );

    this.deleteUser$ = createEffect(() =>
      this.actions$.pipe(
        ofType(UserActions.deleteUser),
        mergeMap(({ id }) =>
          this.userService.deleteUser(id).pipe(
            map(() => UserActions.deleteUserSuccess({ id })),
            catchError((error) => of(UserActions.deleteUserFailure({ error })))
          )
        )
      )
    );

    this.updateUserRole$ = createEffect(() =>
      this.actions$.pipe(
        ofType(UserActions.updateUserRole),
        mergeMap(({ userId, roleId }) =>
          this.userService.updateUserRole(userId, roleId).pipe(
            map((response: void | DefaultResponse) => {
              if (response && 'errorMessages' in response) {
                this.toastr.error('Ошибка назначения роли');
                return UserActions.updateUserRoleFailure({ error: response });
              } else {
                const roleName: string = this.mapRoleIdToName(roleId);
                this.toastr.success('Роль успешно назначена');
                return UserActions.updateUserRoleSuccess({ userId, roleName });
              }
            }),
            catchError((error) => of(UserActions.updateUserRoleFailure({ error })))
          )
        )
      )
    );
  }

  private mapRoleIdToName(roleId: number): string {
    const map: Record<number, string> = {
      1: 'admin',
      2: 'user',
      3: 'super-admin'
    };
    return map[roleId] || 'user';
  }

}
