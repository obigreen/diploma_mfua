import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environments/environment';
import {HttpClient} from '@angular/common/http';
import {UpdateUser} from '../../types/update-user.type';
import {Observable} from 'rxjs';
import {DefaultResponse} from '../../types/default-response.type';
import {User} from '../../types/user.type';
import {CreateUser} from '../../types/create-user.type';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl: string = `${environment.apiUrl}/users`;
  private http: HttpClient = inject(HttpClient);

  getAllUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.baseUrl);
  }

  createUser(data: CreateUser): Observable<User | DefaultResponse> {
    return this.http.post<User | DefaultResponse>(this.baseUrl, data);
  }

  /**
   * Обновляет данные пользоваетеля.
   *
   * @param id - идентификатор пользователя для обновления
   * @param data - Объект с данными для обновления пользователя.
   * @returns {Observable<User | DefaultResponse>}
   */
  updateUser(id: number, data: UpdateUser): Observable<User | DefaultResponse> {
    return this.http.patch<User | DefaultResponse>(`${this.baseUrl}/${id}`, data);
  }

  deleteUser(id: number): Observable<void | DefaultResponse> {
    return this.http.delete<void | DefaultResponse>(`${this.baseUrl}/${id}`);
  }

  updateUserRole(userId: number, roleId: number): Observable<void | DefaultResponse> {
    console.log(roleId)
    return this.http.patch<void | DefaultResponse>(`${this.baseUrl}/${userId}/role/${roleId}`, {});
  }
}
