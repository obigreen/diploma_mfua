import {Injectable} from "@angular/core";
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {BoardService} from '../../shared/services/board.service';
import {catchError, map, mergeMap, of, switchMap, withLatestFrom} from 'rxjs';
import * as BoardsActions from './boards.actions';
import {ToastrService} from 'ngx-toastr';
import {Board} from '../../types/board.type';
import {DefaultResponse} from '../../types/default-response.type';
import {loadBoardById, loadBoardByIdFailure, loadBoardByIdSuccess} from './boards.actions';
import {selectUserRole} from "../auth/auth.selectors";
import {Store} from "@ngrx/store";

@Injectable()
export class BoardsEffects {
    loadBoards$;
    loadBoardById$;
    loadArchivedBoards$;
    createBoard$;
    updateBoard$;
    archiveBoard$;
    restoreBoard$;
    deleteBoard$;

    constructor(
        private store: Store,
        private actions$: Actions,
        private boardService: BoardService,
        private toastr: ToastrService
    ) {
        this.loadBoards$ = createEffect(() =>
            this.actions$.pipe(
                ofType(BoardsActions.loadBoards),
                withLatestFrom(this.store.select(selectUserRole)),
                switchMap(([action, role]) => {
                    const onlyMy = role !== 'super-admin';
                    return this.boardService.getBoards({onlyMy}).pipe(
                        map((boards) => BoardsActions.loadBoardsSuccess({boards})),
                        catchError((error) => of(BoardsActions.loadBoardsFailure({error})))
                    );
                })
            )
        );

        this.loadBoardById$ = createEffect(() =>
            this.actions$.pipe(
                ofType(loadBoardById),
                switchMap(({boardId}) => {
                        return this.boardService.getBoardById(boardId).pipe(
                            map((response: Board | DefaultResponse) => {
                                if ('id' in response) {
                                    return loadBoardByIdSuccess({board: response});
                                } else {
                                    return loadBoardByIdFailure({error: response});
                                }
                            }),
                            catchError(error => of(loadBoardByIdFailure({error})))
                        );
                    }
                )
            )
        );

        this.loadArchivedBoards$ = createEffect(() =>
            this.actions$.pipe(
                ofType(BoardsActions.loadArchivedBoards),
                switchMap(() =>
                    this.boardService.getBoards({onlyMy: true, fromArchive: true}).pipe(
                        map((boards) =>
                            BoardsActions.loadArchivedBoardsSuccess({archivedBoards: boards})
                        ),
                        catchError((error) =>
                            of(BoardsActions.loadArchivedBoardsFailure({error}))
                        )
                    )
                )
            )
        );

        this.createBoard$ = createEffect(() =>
            this.actions$.pipe(
                ofType(BoardsActions.createBoard),
                mergeMap(({data}) =>
                    this.boardService.createBoard(data).pipe(
                        map((response: Board | DefaultResponse) => {
                            if ('id' in response) {
                                this.toastr.success('Доска успешно создана');
                                return BoardsActions.createBoardSuccess({board: response});
                            } else {
                                this.toastr.error('Произошла ошибка при создании доски. Обратитесь в поддержку');
                                return BoardsActions.createBoardFailure({error: response});
                            }
                        }),
                        catchError((error) => {
                            this.toastr.error('Ошибка при создании доски');
                            return of(BoardsActions.createBoardFailure({error}));
                        })
                    )
                )
            )
        );

        this.updateBoard$ = createEffect(() =>
            this.actions$.pipe(
                ofType(BoardsActions.updateBoard),
                mergeMap(({boardId, data}) =>
                    this.boardService.updateBoard(boardId, data).pipe(
                        map((response: void | DefaultResponse) => {
                            if (response && 'errorMessages' in response) {
                                this.toastr.error('Произошла ошибка при изменении доски. Обратитесь в поддержку');
                                return BoardsActions.updateBoardFailure({error: response});
                            } else {
                                const updatedBoard: Board = {id: boardId, ...data} as Board;
                                this.toastr.success('Доска успешно обновлена');
                                return BoardsActions.updateBoardSuccess({board: updatedBoard});
                            }
                        }),
                        catchError((error) => {
                            this.toastr.error('Ошибка при обновлении доски');
                            return of(BoardsActions.updateBoardFailure({error}));
                        })
                    )
                )
            )
        );

        this.archiveBoard$ = createEffect(() =>
            this.actions$.pipe(
                ofType(BoardsActions.archiveBoard),
                mergeMap(({boardId}) =>
                    this.boardService.archiveBoard(boardId).pipe(
                        map((response: Board | DefaultResponse) => {
                            if ('id' in response) {
                                this.toastr.success('Доска перемещена в архив');
                                return BoardsActions.archiveBoardSuccess({boardId});
                            } else {
                                this.toastr.error('Произошла ошибка при перемещении доски в архив. Обратитесь в поддержку');
                                return BoardsActions.archiveBoardFailure({error: response});
                            }
                        }),
                        catchError((error) => {
                            this.toastr.error('Ошибка при архивировании доски');
                            return of(BoardsActions.archiveBoardFailure({error}));
                        })
                    )
                )
            )
        );

        this.restoreBoard$ = createEffect(() =>
            this.actions$.pipe(
                ofType(BoardsActions.restoreBoard),
                mergeMap(({id}) =>
                    this.boardService.restoreBoard(id).pipe(
                        map((response: Board | DefaultResponse) => {
                            if ('id' in response) {
                                this.toastr.success('Доска успешно восстановлена');
                                return BoardsActions.restoreBoardSuccess({board: response});
                            } else {
                                this.toastr.error('Произошла ошибка при восстановлении доски из архива. Обратитесь в поддержку');
                                return BoardsActions.restoreBoardFailure({error: response});
                            }
                        }),
                        catchError((error) => {
                            this.toastr.error('Ошибка при восстановлении доски из архива');
                            return of(BoardsActions.restoreBoardFailure({error}));
                        })
                    )
                )
            )
        );

        this.deleteBoard$ = createEffect(() =>
            this.actions$.pipe(
                ofType(BoardsActions.deleteBoard),
                mergeMap(({id}) =>
                    this.boardService.deleteBoard(id).pipe(
                        map((response: void | DefaultResponse) => {
                            if (response && 'errorMessages' in response) {
                                this.toastr.success('Произошла ошибка при удалении доски. Обратитесь в поддержку');
                                return BoardsActions.deleteBoardFailure({error: response});
                            } else {
                                this.toastr.success('Доска удалена навсегда');
                                return BoardsActions.deleteBoardSuccess({id});
                            }
                        }),
                        catchError((error) => {
                            this.toastr.error('Ошибка при удалении доски');
                            return of(BoardsActions.deleteBoardFailure({error}));
                        })
                    )
                )
            )
        );
    }
}
