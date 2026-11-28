import { Injectable } from "@angular/core";
import * as AuthActions from './auth.actions';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import { AuthService } from "../../core/auth/auth.service";
import {catchError, map, mergeMap, of, tap, withLatestFrom} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {selectRedirectAfterLogin} from './auth.selectors';
import {loadUserProfileFailure, loadUserProfileSuccess} from './auth.actions';
import {UserInfo} from '../../types/user-info.type';

@Injectable()
export class AuthEffects {
  loadUserProfile$;
  login$;
  loginFailure$;
  loginSuccess$;
  loadUserProfileSuccess$;
  logout$;

  constructor(
    private actions$: Actions,
    private authService: AuthService,
    private toastr: ToastrService,
    private store: Store,
    private router: Router
  ) {
    this.loadUserProfile$ = createEffect(() =>
      this.actions$.pipe(
        ofType(AuthActions.loadUserProfile),
        mergeMap(() => {
          if (!navigator.onLine) {
            return of(loadUserProfileFailure({ error: 'Offline' }));
          }

          const token: string | null = this.authService.getAccessToken();
          if (!token) {
            return of(loadUserProfileFailure({ error: 'No token' }));
          }
          return this.authService.me().pipe(
            map((user: UserInfo) => loadUserProfileSuccess({ user })),
            catchError((error) => of(loadUserProfileFailure({ error })))
          );
        })
      )
    );
    this.login$ = createEffect(() =>
      this.actions$.pipe(
        ofType(AuthActions.login),
        mergeMap(({ usernameOrEmail, password }) =>
          this.authService.login(usernameOrEmail, password).pipe(
            map((response) => {
              if ('accessToken' in response) {
                this.authService.setAccessToken(response.accessToken);
                this.toastr.success('Вы успешно вошли в систему');
                return AuthActions.loginSuccess({ accessToken: response.accessToken, redirect: true });
              } else {
                return AuthActions.loginFailure({ error: response });
              }
            }),
            catchError((error) => of(AuthActions.loginFailure({ error })))
          )
        )
      )
    );
    this.loginFailure$ = createEffect(() =>
        this.actions$.pipe(
          ofType(AuthActions.loginFailure),
          tap(({ error }) => {
            if (error?.status === 401 || error?.status === 400) {
              this.toastr.error('Неверный логин или пароль');
            } else {
              this.toastr.error('Ошибка при авторизации. Попробуйте снова');
              console.error('Login error:', error);
            }
          })
        ),
      { dispatch: false }
    );

    this.loginSuccess$ = createEffect(() =>
        this.actions$.pipe(
          ofType(AuthActions.loginSuccess),
          tap(() => {
            this.store.dispatch(AuthActions.loadUserProfile());
          })
        ),
      { dispatch: false }
    );
    this.loadUserProfileSuccess$ = createEffect(() =>
        this.actions$.pipe(
          ofType(AuthActions.loadUserProfileSuccess),
          withLatestFrom(this.store.select(selectRedirectAfterLogin)),
          tap(([_, redirectAfterLogin]) => {
            if (redirectAfterLogin) {
              this.router.navigate(['/boards']);
              this.store.dispatch(AuthActions.clearRedirectAfterLogin());
            }
          })
        ),
      { dispatch: false }
    );
    this.logout$ = createEffect(() =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        mergeMap(() =>
          this.authService.logout().pipe(
            map(() => {
              this.authService.removeAccessTokenAndCookie();
              this.toastr.success('Вы вышли из системы');
              this.router.navigate(['/login']);
              return AuthActions.logoutSuccess()
            }),
            catchError((error) => of(AuthActions.logoutFailure({ error })))
          )
        )
      )
    );
  }
}
