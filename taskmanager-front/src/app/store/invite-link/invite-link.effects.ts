import { Injectable } from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {InviteLinkService} from '../../shared/services/invite-link.service';
import {ToastrService} from 'ngx-toastr';
import {catchError, map, mergeMap, of, tap} from 'rxjs';
import * as InviteLinkActions from './invite-link.actions';

@Injectable()
export class InviteLinkEffects {
  loadInviteLink$;
  generateInviteLink$;
  deleteInviteLink$;

  constructor(
    private actions$: Actions,
    private inviteLinkService: InviteLinkService,
    private toastr: ToastrService
  ) {
    this.loadInviteLink$ = createEffect(() =>
      this.actions$.pipe(
        ofType(InviteLinkActions.loadInviteLink),
        mergeMap(({ boardId }) =>
          this.inviteLinkService.findInviteLink(boardId).pipe(
            map((res) => {
              if ('inviteLink' in res) {
                return InviteLinkActions.loadInviteLinkSuccess({ inviteLink: res.inviteLink });
              } else {
                return InviteLinkActions.loadInviteLinkFailure({ error: res });
              }
            }),
            catchError((error) =>
              of(InviteLinkActions.loadInviteLinkFailure({ error }))
            )
          )
        )
      )
    );

    this.generateInviteLink$ = createEffect(() =>
      this.actions$.pipe(
        ofType(InviteLinkActions.generateInviteLink),
        mergeMap(({ boardId }) =>
          this.inviteLinkService.generateInviteLink(boardId).pipe(
            map(res => InviteLinkActions.generateInviteLinkSuccess({ inviteLink: res.inviteLink })),
            tap(() => this.toastr.success('Ссылка сгенерирована')),
            catchError(error => {
              this.toastr.error('Ошибка при создании ссылки');
              return of(InviteLinkActions.generateInviteLinkFailure({ error }));
            })
          )
        )
      )
    );

    this.deleteInviteLink$ = createEffect(() =>
      this.actions$.pipe(
        ofType(InviteLinkActions.deleteInviteLink),
        mergeMap(({ boardId }) =>
          this.inviteLinkService.deleteInviteLink(boardId).pipe(
            map(() => InviteLinkActions.deleteInviteLinkSuccess()),
            tap(() => this.toastr.success('Ссылка успешно удалена')),
            catchError((error) => {
              console.error('[InviteLink] Ошибка удаления ссылки:', error);
              return of(InviteLinkActions.deleteInviteLinkFailure({ error }));
            })
          )
        )
      )
    );
  }
}
