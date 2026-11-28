import {Actions, createEffect, ofType} from "@ngrx/effects";
import {Injectable} from '@angular/core';
import {BoardMemberService} from '../../shared/services/board-member.service';
import {ToastrService} from 'ngx-toastr';
import {catchError, map, mergeMap, of, switchMap} from 'rxjs';
import * as BoardMembersActions from './board-members.actions';

@Injectable()
export class BoardMembersEffects {
  loadBoardMembers$;
  deleteBoardMember$;

  constructor(
    private actions$: Actions,
    private boardMemberService: BoardMemberService,
    private toastr: ToastrService
  ) {
    this.loadBoardMembers$ = createEffect(() =>
      this.actions$.pipe(
        ofType(BoardMembersActions.loadBoardMembers),
        switchMap(({ boardId }) =>
          this.boardMemberService.getAllBoardMembers(boardId).pipe(
            map(members => BoardMembersActions.loadBoardMembersSuccess({ members })),
            catchError(error => {
              this.toastr.error('Ошибка при загрузке участников доски');
              return of(BoardMembersActions.loadBoardMembersFailure({ error }));
            })
          )
        )
      )
    );

    this.deleteBoardMember$ = createEffect(() =>
      this.actions$.pipe(
        ofType(BoardMembersActions.deleteBoardMember),
        mergeMap(({ boardId, memberId }) =>
          this.boardMemberService.deleteBoardMemberById(boardId, memberId).pipe(
            map(() => {
              this.toastr.success('Пользователь удалён с доски');
              return BoardMembersActions.deleteBoardMemberSuccess({ memberId });
            }),
            catchError((error) => {
              this.toastr.error('Ошибка при удалении участника');
              return of(BoardMembersActions.deleteBoardMemberFailure({ error }));
            })
          )
        )
      )
    );
  }
}
