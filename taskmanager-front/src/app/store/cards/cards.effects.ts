import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {catchError, map, mergeMap, of, switchMap} from 'rxjs';
import * as CardsActions from './cards.actions';
import {CardService} from '../../shared/services/card.service';
import {ToastrService} from 'ngx-toastr';
import {DefaultResponse} from '../../types/default-response.type';
import {loadArchivedCards, loadArchivedCardsFailure, loadArchivedCardsSuccess} from './cards.actions';

@Injectable()
export class CardsEffects {
  loadCards$;
  createCard$;
  updateCard$;
  archiveCard$;
  loadArchivedCards$;
  restoreCard$;
  deleteCard$;

  constructor(private actions$: Actions, private cardService: CardService, private toastr: ToastrService) {
    this.loadCards$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardsActions.loadCards),
        mergeMap(({ boardId }) =>
          this.cardService.getBoardCardsByBoardId(boardId).pipe(
            map(cards => CardsActions.loadCardsSuccess({ cards })),
            catchError(error => of(CardsActions.loadCardsFailure({ error })))
          )
        )
      )
    );

    this.loadArchivedCards$ = createEffect(() =>
      this.actions$.pipe(
        ofType(loadArchivedCards),
        switchMap(({ boardId }) =>
          this.cardService.getBoardCardsByBoardId(boardId, true).pipe(
            map((cards) => {
              const sortedCards = cards.sort((a, b) =>
                new Date(b.deletedAt!).getTime() - new Date(a.deletedAt!).getTime()
              );
              return loadArchivedCardsSuccess({ archivedCards: sortedCards });
            }),
            catchError(error => of(loadArchivedCardsFailure({ error })))
          )
        )
      )
    );

    this.createCard$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardsActions.createCard),
        mergeMap(({ data }) =>
          this.cardService.createCard(data).pipe(
            map((response) => {
              if ('id' in response) {
                this.toastr.success('Карточка успешно создана');
                return CardsActions.createCardSuccess({ card: response });
              } else {
                // Это ошибка
                return CardsActions.createCardFailure({ error: response });
              }
            }),
            catchError((error) => of(CardsActions.createCardFailure({ error })))
          )
        )
      )
    );

    this.updateCard$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardsActions.updateCard),
        mergeMap(({ id, changes, boardId }) =>
          this.cardService.updateCard(id, changes).pipe(
            map((response: void | DefaultResponse ) => {
              if (response && 'errorMessages' in response) {
                this.toastr.error('Ошибка при обновлении карточки');
                return CardsActions.updateCardFailure({ error: response });
              } else {
                this.toastr.success('Карточка успешно обновлена');
                return CardsActions.updateCardSuccess({ id, changes, boardId });
              }
            }),
            catchError((error) => {
              console.error('[CardsEffects] Ошибка при обновлении карточки:', error);
              this.toastr.error('Ошибка при обновлении карточки');
              return of(CardsActions.updateCardFailure({ error }));
            })
          )
        )
      )
    );

    this.archiveCard$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardsActions.archiveCard),
        mergeMap(({ id }) =>
          this.cardService.archiveCard(id).pipe(
            map((response) => {
              if ('id' in response) {
                this.toastr.success('Карточка успешно перемещена в архив');
                return CardsActions.archiveCardSuccess({ card: response });
              } else {
                this.toastr.error('Ошибка при архивировании карточки');
                return CardsActions.archiveCardFailure({ error: response });
              }
            }),
            catchError((error) => {
              this.toastr.error('Ошибка при архивировании карточки');
              return of(CardsActions.archiveCardFailure({ error }));
            })
          )
        )
      )
    );

    this.restoreCard$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardsActions.restoreCard),
        switchMap(({ id }) =>
          this.cardService.restoreCard(id).pipe(
            map((response) => {
              if ('id' in response) {
                this.toastr.success('Карточка успешно восстановлена');
                return CardsActions.restoreCardSuccess({ card: response });
              } else {
                this.toastr.error('Не удалось восстановить карточку');
                return CardsActions.restoreCardFailure({ error: response });
              }
            }),
            catchError(error => {
              this.toastr.error('Ошибка при восстановлении карточки');
              return of(CardsActions.restoreCardFailure({ error }));
            })
          )
        )
      )
    );

    this.deleteCard$ = createEffect(() =>
      this.actions$.pipe(
        ofType(CardsActions.deleteCard),
        switchMap(({ id }) =>
          this.cardService.deleteCard(id).pipe(
            map((response) => {
              if (response && 'errorMessages' in response) {
                this.toastr.error('Не удалось удалить карточку');
                return CardsActions.deleteCardFailure({ error: response });
              } else {
                this.toastr.success('Карточка удалена навсегда');
                return CardsActions.deleteCardSuccess({ id });
              }
            }),
            catchError(error => {
              this.toastr.error('Ошибка при удалении карточки');
              return of(CardsActions.deleteCardFailure({ error }));
            })
          )
        )
      )
    );
  }
}
