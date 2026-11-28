import {inject, Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {filter, map, Observable, of, switchMap, take, tap} from 'rxjs';
import {loadBoardMembers} from '../../../store/board-members/board-members.actions';
import {selectAllBoardMembers, selectBoardMembersLoading} from '../../../store/board-members/board-members.selectors';
import {selectUser} from '../../../store/auth/auth.selectors';
import {BoardMember} from '../../../types/board-member.type';
import {ToastrService} from 'ngx-toastr';
import {UserInfo} from '../../../types/user-info.type';

@Injectable({providedIn: 'root'})
export class BoardMemberGuard implements CanActivate {
  private store = inject(Store);
  private router = inject(Router);
  private toastr: ToastrService = inject(ToastrService);

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    const boardId = Number(route.paramMap.get('id'));

    return this.store.select(selectUser).pipe(
      filter((user): user is UserInfo => !!user),
      take(1),
      switchMap((user) => {
        if (user.roleName === 'super-admin') {
          return of(true);
        }

        this.store.dispatch(loadBoardMembers({ boardId }));

        return this.store.select(selectAllBoardMembers).pipe(
          // ЖДЁМ, пока в store появятся участники именно этой доски
          filter((members) =>
            members.some((m) => m.boardId === boardId)
          ),
          take(1), // ⛔️ чтобы не сработал второй раз
          map((members) => {
            const filtered = members.filter((m) => m.boardId === boardId);
            return filtered.some((m) => m.memberId === user.userId);
          }),
          tap((isAllowed) => {
            if (!isAllowed) {
              this.toastr.error('У вас нет доступа к этой доске');
              this.router.navigate(['/boards']);
            }
          })
        );
      })
    );
  }

}
