import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environments/environment';
import {Router} from '@angular/router';
import {CookieService} from 'ngx-cookie-service';
import {Observable} from 'rxjs';
import {LoginResponse} from '../../types/login-response.type';
import {DefaultResponse} from '../../types/default-response.type';
import {HttpClient} from '@angular/common/http';
import {UserInfo} from '../../types/user-info.type';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  ACCESS_TOKEN_KEY = 'accessToken';

  // Базовый URL для запросов авторизации
  private baseUrl: string = `${environment.apiUrl}/auth`;

  // Сервисы
  private http: HttpClient = inject(HttpClient);
  private router: Router = inject(Router);
  private cookieService: CookieService = inject(CookieService);

  /**
   * Выполняет вход пользователя.
   *
   * Отправляет запрос с логином (или email) и паролем на эндпоинт /login.
   * Устанавливает куки и возвращает ответ сервера с токенами или сообщением об ошибке.
   *
   * @param usernameOrEmail Логин или email пользователя
   * @param password Пароль пользователя
   * @returns {Observable<LoginResponse | DefaultResponse>}
   */
  login(usernameOrEmail: string, password: string): Observable<LoginResponse | DefaultResponse> {
    return this.http.post<LoginResponse | DefaultResponse>(`${this.baseUrl}/login`, {
      usernameOrEmail,
      password
    }, {withCredentials: true});
  }

  /**
   * Получает информацию о текущем пользователе.
   *
   * Отправляет GET-запрос на эндпоинт /me для получения данных профиля.
   *
   * @returns {Observable<UserInfo>}
   */
  me(): Observable<UserInfo> {
    return this.http.get<UserInfo>(`${this.baseUrl}/me`);
  }

  /**
   * Обновляет токены пользователя.
   *
   * Отправляет POST-запрос на эндпоинт /refresh-token.
   * Используется для получения нового accessToken без повторного входа в систему.
   *
   * @returns {Observable<LoginResponse>}
   */
  refresh(): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/refresh-token`, {}, {withCredentials: true});
  }

  /**
   * Выполняет выход пользователя.
   *
   * Удаляет токен из localStorage и редиректит пользователя на страницу логина.
   * Параллельно отправляет запрос на сервер для завершения сессии (если возможно).
   *
   * @returns {Observable<void>}
   */
  logout(): Observable<void> {
    this.removeAccessTokenAndCookie();
    this.router.navigate(['/login']);

    // Пытаемся уведомить сервер (не критично, если не сработает)
    return this.http.post<void>(`${this.baseUrl}/logout`, {}, {withCredentials: true});
  }

  /**
   * Получает accessToken из localStorage.
   *
   * @returns {string | null} accessToken, если он существует, иначе null
   */
  public getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  /**
   * Сохраняет новый accessToken в localStorage и обновляет состояние авторизации.
   * Также оповещает всех подписчиков через isLogged$ о смене состояния на "залогонился".
   *
   * @param accessToken Новый accessToken пользователя
   *
   * @returns {void}
   */
  public setAccessToken(accessToken: string): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
  }

  /**
   * Удаляет accessToken из localStorage и refreshToken из cookies.
   * После удаления обновляет локальное состояние авторизации и уведомляет всех подписчиков об изменении (разлогинивание).
   *
   * @returns {void}
   */
  public removeAccessTokenAndCookie(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    this.cookieService.delete('refreshToken');
  }
}
