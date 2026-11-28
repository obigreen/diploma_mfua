import {Injectable} from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {ColumnService} from '../../shared/services/column.service';
import {catchError, map, mergeMap, of, switchMap} from 'rxjs';
import * as ColumnsActions from './columns.actions';
import {ToastrService} from 'ngx-toastr';
import {Column} from '../../types/column.type';
import {DefaultResponse} from '../../types/default-response.type';

@Injectable()
export class ColumnsEffects {
    loadColumns$;
    loadArchivedColumns$;
    createColumn$;
    updateColumn$;
    archiveColumn$;
    restoreColumn$;
    deleteColumn$;

    constructor(
        private actions$: Actions,
        private columnsService: ColumnService,
        private toastr: ToastrService
    ) {
        this.loadColumns$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ColumnsActions.loadColumns),
                switchMap(({boardId}) =>
                    this.columnsService.getColumnsByBoardId(boardId).pipe(
                        map(columns => ColumnsActions.loadColumnsSuccess({columns})),
                        catchError(error => of(ColumnsActions.loadColumnsFailure({error})))
                    )
                )
            )
        );

        this.loadArchivedColumns$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ColumnsActions.loadArchivedColumns),
                switchMap(({boardId}) =>
                    this.columnsService.getColumnsByBoardId(boardId, true).pipe(
                        map(columns => ColumnsActions.loadArchivedColumnsSuccess({columns})),
                        catchError(error =>
                            of(ColumnsActions.loadArchivedColumnsFailure({error}))
                        )
                    )
                )
            )
        );

        this.createColumn$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ColumnsActions.createColumn),
                mergeMap(({data}) =>
                    this.columnsService.createColumn(data).pipe(
                        map((column) => {
                            if ('id' in column) {
                                this.toastr.success('Колонка успешно создана');
                                return ColumnsActions.createColumnSuccess({column});
                            } else {
                                return ColumnsActions.createColumnFailure({error: column});
                            }
                        }),
                        catchError((error) =>
                            of(ColumnsActions.createColumnFailure({error}))
                        )
                    )
                )
            )
        );

        this.updateColumn$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ColumnsActions.updateColumn),
                mergeMap(({id, data}) =>
                    this.columnsService.updateColumn(id, data).pipe(
                        map((response: void | DefaultResponse) => {
                            if (response && 'errorMessages' in response) {
                                this.toastr.error('Ошибка при обновлении карточки');
                                return ColumnsActions.updateColumnFailure({error: response});
                            } else {
                                this.toastr.success('Колонка успешно обновлена');
                                return ColumnsActions.updateColumnSuccess({column: {id, ...data} as Column});
                            }
                        }),
                        catchError((error) =>
                            of(ColumnsActions.updateColumnFailure({error}))
                        )
                    )
                )
            )
        );

        this.archiveColumn$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ColumnsActions.archiveColumn),
                mergeMap(({id}) =>
                    this.columnsService.archiveColumn(id).pipe(
                        map((response) => {
                            if ('id' in response) {
                                this.toastr.success('Колонка перемещена в архив');
                                return ColumnsActions.archiveColumnSuccess({column: response});
                            } else {
                                this.toastr.error('Не удалось архивировать колонку. Обратитесь в поддержку');
                                return ColumnsActions.archiveColumnFailure({error: response});
                            }
                        }),
                        catchError((error) => {
                            this.toastr.error('Ошибка при архивировании колонки');
                            return of(ColumnsActions.archiveColumnFailure({error}));
                        })
                    )
                )
            )
        );

        this.restoreColumn$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ColumnsActions.restoreColumn),
                mergeMap(({ columnId }) =>
                    this.columnsService.restoreColumn(columnId).pipe(
                        map((column) => {
                            if ('id' in column) {
                                this.toastr.success('Колонка успешно восстановлена');
                                return ColumnsActions.restoreColumnSuccess({ column });
                            } else {
                                return ColumnsActions.restoreColumnFailure({ error: column });
                            }
                        }),
                        catchError((error) =>
                            of(ColumnsActions.restoreColumnFailure({ error }))
                        )
                    )
                )
            )
        );

        this.deleteColumn$ = createEffect(() =>
            this.actions$.pipe(
                ofType(ColumnsActions.deleteColumn),
                mergeMap(({ columnId }) =>
                    this.columnsService.deleteColumn(columnId).pipe(
                        map((response) => {
                            if (response && 'errorMessages' in response) {
                                this.toastr.error('Не удалось удалить колонку');
                                return ColumnsActions.deleteColumnFailure({error: response});
                            } else {
                                this.toastr.success('Колонка успешно удалена');
                                return ColumnsActions.deleteColumnSuccess({ columnId });
                            }
                        }),
                        catchError((error) =>
                            of(ColumnsActions.deleteColumnFailure({ error }))
                        )
                    )
                )
            )
        );
    }
}
