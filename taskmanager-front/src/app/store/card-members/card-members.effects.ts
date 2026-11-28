import {Injectable} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {catchError, map, of, switchMap, tap} from 'rxjs';
import * as CardMembersActions from './card-members.actions';
import {CardMemberService} from '../../shared/services/card-member.service';

@Injectable()
export class CardMembersEffects {
  loadCardMembers$;
  addCardMember$;
  removeCardMember$

  constructor(
    private actions$: Actions,
    private cardMemberService: CardMemberService,
    private toastr: ToastrService
  ) {
    this.loadCardMembers$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardMembersActions.loadCardMembers),
        switchMap(({ boardId }) =>
          this.cardMemberService.getAllCardMembersByBoardId(boardId).pipe(
            map((cardMembers) => CardMembersActions.loadCardMembersSuccess({ cardMembers })),
            catchError((error) =>
              of(CardMembersActions.loadCardMembersFailure({ error: error.message }))
            )
          )
        )
      )
    );

    this.addCardMember$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardMembersActions.addCardMember),
        switchMap(({ cardId, userId, boardId }) =>
          this.cardMemberService.addMemberToCard({ boardCardId: cardId, userId }).pipe(
            map((member) => CardMembersActions.addCardMemberSuccess({ member, boardId })),
            tap(() => this.toastr.success('Пользователь добавлен в карточку')),
            catchError((error) => {
              this.toastr.error('Ошибка при добавлении пользователя');
              return of(CardMembersActions.addCardMemberFailure({ error }));
            })
          )
        )
      )
    );

    this.removeCardMember$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardMembersActions.removeCardMember),
        switchMap(({ cardId, userId, boardId }) =>
          this.cardMemberService.removeMemberFromCard(cardId, userId).pipe(
            map(() => CardMembersActions.removeCardMemberSuccess({ cardId, userId, boardId })),
            tap(() => this.toastr.success('Пользователь удалён из карточки')),
            catchError((error) => {
              this.toastr.error('Ошибка при удалении пользователя');
              return of(CardMembersActions.removeCardMemberFailure({ error }));
            })
          )
        )
      )
    );
  }
}
