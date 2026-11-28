import {inject} from '@angular/core';
import {AuthService} from './auth.service';
import {
  BehaviorSubject,
  catchError,
  concatMap,
  filter,
  finalize,
  switchMap,
  take,
  tap,
  throwError
} from 'rxjs';
import {HttpHandlerFn, HttpInterceptorFn, HttpRequest} from '@angular/common/http';
import {LoginResponse} from '../../types/login-response.type';
import {log} from '@angular-devkit/build-angular/src/builders/ssr-dev-server';

let isRefreshing$: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  // console.log('[Interceptor] Запрос:', req.url);

  const authService: AuthService = inject(AuthService);
  const accessToken: string | null = authService.getAccessToken();

  // console.log('[Interceptor] Текущий токен:', accessToken);

  // Если токена нет, продолжаем запрос без него
  if (!accessToken) {
    // console.log('[Interceptor] Нет токена, продолжаем без авторизации');
    return next(req);
  }

  // Если уже идет процесс обновления токена
  if (isRefreshing$.value) {
    // console.log('[Interceptor] Токен обновляется, ждем завершения...');
    return waitForToken(authService, req, next);
  }

  // Добавляем токен и обрабатываем запрос
  return next(addToken(req, accessToken)).pipe(
    catchError(error => {
      // Если ошибка связана с истекшим токеном
      if (error.status === 401) {
        // console.error('[Interceptor] Ошибка запроса:', error);
        return refreshAndProceed(authService, req, next);
      }

      return throwError(() => error); // Пробрасываем ошибку дальше
    })
  );
};

const refreshAndProceed = (authService: AuthService, req: HttpRequest<any>, next: HttpHandlerFn) => {
  if (!isRefreshing$.value) {
    // console.log('[Refresh] Начинаем обновление токена...');
    // Устанавливаем флаг "обновляется"
    isRefreshing$.next(true);

    return authService.refresh().pipe(
      tap((res) => {
        // console.log('[Refresh] Ответ:', res);
        if (res?.accessToken) {
          authService.setAccessToken(res.accessToken);
        } else {
          // console.warn('[Refresh] accessToken не получен!');
        }
      }),
      concatMap((res) => {
        if (!res?.accessToken) {
          return throwError(() => new Error('accessToken is missing'));
        }
        return next(addToken(req, res.accessToken));
      }),
      catchError((error) => {
        // console.error('[Refresh] Ошибка при обновлении токена:', error);
        authService.logout();
        return throwError(() => error);
      }),
      finalize(() => {
        // console.log('[Refresh] finalize → сбрасываем isRefreshing$');
        isRefreshing$.next(false);
      })
    );
  }

  // Ждем, пока обновление завершится
  // console.log('[Refresh] Уже идет обновление, ждем...');
  return waitForToken(authService, req, next);
};

const waitForToken = (authService: AuthService, req: HttpRequest<any>, next: HttpHandlerFn) => {
  // console.log('[Wait] Ожидание обновления токена...');
  // console.log(isRefreshing$)

  return isRefreshing$.pipe(
    // Ждем завершения обновления
    filter((refreshing) => !refreshing),
    // Ждем одного обновления
    // take(1),
    switchMap(() => {
      // console.log('[Wait] Обновление завершено! Берем новый токен...');
      // Берем актуальный токен
      const newAccessToken = authService.getAccessToken();
      if (newAccessToken) {
        // Добавляем обновленный токен
        return next(addToken(req, newAccessToken));
      }
      // Если токен не обновился, продолжаем без него
      // console.warn('[Wait] Токен не обновился! Продолжаем без него.');
      return next(req);
    })
  );
};

const addToken = (req: HttpRequest<any>, accessToken: string): HttpRequest<any> => {
  return req.clone({
    setHeaders: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
};
