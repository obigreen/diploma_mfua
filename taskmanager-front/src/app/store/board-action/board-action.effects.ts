import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import * as ActionsSet from './board-action.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import {BoardActionService} from '../../shared/services/board-action.service';
import {updateCardSuccess} from '../cards/cards.actions';
import {loadBoardActions} from './board-action.actions';
import {addCardMemberSuccess, removeCardMemberSuccess} from '../card-members/card-members.actions';

@Injectable()
export class BoardActionEffects {
  loadBoardActions$;
  refreshBoardActionsAfterCardUpdate$;
  refreshBoardActionsAfterMemberChange$;

  constructor(
    private readonly actions$: Actions,
    private readonly boardActionService: BoardActionService
  ) {
    this.loadBoardActions$ = createEffect(() =>
      this.actions$.pipe(
        ofType(ActionsSet.loadBoardActions),
        switchMap(({ boardId }) =>
          this.boardActionService.getBoardActions(boardId).pipe(
            map((data) => {
              return ActionsSet.loadBoardActionsSuccess({data})
            }),
            catchError((error) =>
              of(ActionsSet.loadBoardActionsFailure({ error }))
            )
          )
        )
      )
    );

    this.refreshBoardActionsAfterCardUpdate$ = createEffect(() =>
      this.actions$.pipe(
        ofType(updateCardSuccess),
        map(({ boardId }) => loadBoardActions({ boardId }))
      )
    );

    this.refreshBoardActionsAfterMemberChange$ = createEffect(() =>
      this.actions$.pipe(
        ofType(
          addCardMemberSuccess,
          removeCardMemberSuccess
        ),
        map(({ boardId }) => loadBoardActions({ boardId }))
      )
    );
  }
}
