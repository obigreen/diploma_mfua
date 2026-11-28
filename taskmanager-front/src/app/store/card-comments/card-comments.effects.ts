import {Injectable} from '@angular/core';
import {ToastrService} from 'ngx-toastr';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {CardCommentService} from '../../shared/services/card-comment.service';
import {catchError, map, of, switchMap, tap} from 'rxjs';
import * as CardCommentsActions from './card-comments.actions';

@Injectable()
export class CardCommentsEffects {
  loadCardComments$;
  createCardComment$;
  updateCardComment$;
  deleteCardComment$;

  constructor(
    private actions$: Actions,
    private cardCommentService: CardCommentService,
    private toastr: ToastrService
  ) {
    this.loadCardComments$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardCommentsActions.loadCardComments),
        switchMap(({ boardId }) =>
          this.cardCommentService.getCardsCommentsByBoardId(boardId).pipe(
            map((comments) => CardCommentsActions.loadCardCommentsSuccess({ comments })),
            catchError((error) => {
              console.error('Ошибка при загрузке комментариев:', error);
              return of(CardCommentsActions.loadCardCommentsFailure({ error }));
            })
          )
        )
      )
    );

    this.createCardComment$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardCommentsActions.createCardComment),
        switchMap(({ data }) =>
          this.cardCommentService.createCardComment(data).pipe(
            map((response) => {
              if ('id' in response) {
                this.toastr.success('Комментарий успешно добавлен');
                return CardCommentsActions.createCardCommentSuccess({ comment: response });
              } else {
                this.toastr.error('Не удалось добавить комментарий');
                return CardCommentsActions.createCardCommentFailure({ error: response });
              }
            }),
            catchError((error) => {
              this.toastr.error('Ошибка при добавлении комментария');
              return of(CardCommentsActions.createCardCommentFailure({ error }));
            })
          )
        )
      )
    );

    this.updateCardComment$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardCommentsActions.updateCardComment),
        switchMap(({ id, text }) =>
          this.cardCommentService.updateComment(id, text).pipe(
            map((response) => {
              if (response && 'errorMessages' in response) {
                this.toastr.error('Не удалось обновить комментарий');
                return CardCommentsActions.updateCardCommentFailure({ error: response });
              } else {
                this.toastr.success('Комментарий успешно обновлён');
                return CardCommentsActions.updateCardCommentSuccess({ id, text });
              }
            }),
            catchError((error) => {
              this.toastr.error('Ошибка при обновлении комментария');
              return of(CardCommentsActions.updateCardCommentFailure({ error }));
            })
          )
        )
      )
    );

    this.deleteCardComment$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardCommentsActions.deleteCardComment),
        switchMap(({ id }) =>
          this.cardCommentService.deleteComment(id).pipe(
            map((response) => {
              if (response && 'errorMessages' in response) {
                this.toastr.error('Не удалось удалить комментарий');
                return CardCommentsActions.deleteCardCommentFailure({ error: response });
              } else {
                this.toastr.success('Комментарий успешно удалён');
                return CardCommentsActions.deleteCardCommentSuccess({ id });
              }
            }),
            catchError((error) => {
              this.toastr.error('Ошибка при удалении комментария');
              return of(CardCommentsActions.deleteCardCommentFailure({ error }));
            })
          )
        )
      )
    );
  }
}
