import {Injectable} from '@angular/core';
import {Actions, createEffect, ofType} from '@ngrx/effects';
import {TimeTrackingService} from '../../shared/services/time-tracking.service';
import * as TimeTrackingActions from './time-tracking.actions';
import {catchError, map, mergeMap, of, switchMap} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {Store} from '@ngrx/store';

@Injectable()
export class TimeTrackingEffects {
  loadAllTimeTrackings$;
  loadTotalTimeByBoard$;
  loadUserTimeTracking$;
  loadTotalTimeByUser$;
  addTimeTracking$;
  updateTimeTracking$;
  refreshUserTimeTracking$;
  deleteTimeTracking$;

  constructor(
    private readonly actions$: Actions,
    private readonly timeTrackingService: TimeTrackingService,
    private readonly toastr: ToastrService,
    private readonly store: Store
  ) {
    this.loadAllTimeTrackings$ = createEffect(() =>
      this.actions$.pipe(
        ofType(TimeTrackingActions.loadAllTimeTrackings),
        switchMap(() =>
          this.timeTrackingService.getAllTimeTrackings().pipe(
            map(data => TimeTrackingActions.loadAllTimeTrackingsSuccess({ data })),
            catchError(error => of(TimeTrackingActions.loadAllTimeTrackingsFailure({ error })))
          )
        )
      )
    );


    this.loadTotalTimeByBoard$ = createEffect(() =>
      this.actions$.pipe(
        ofType(TimeTrackingActions.loadTotalTimeByBoard),
        switchMap(({ boardId }) =>
          this.timeTrackingService.getTotalTimeByBoard(boardId).pipe(
            map((data) =>
              TimeTrackingActions.loadTotalTimeByBoardSuccess({ data })
            ),
            catchError((error) =>
              of(TimeTrackingActions.loadTotalTimeByBoardFailure({ error }))
            )
          )
        )
      )
    );

    this.loadUserTimeTracking$ = createEffect(() =>
      this.actions$.pipe(
        ofType(TimeTrackingActions.loadUserTimeTracking),
        switchMap(({ boardId }) =>
          this.timeTrackingService.getUserTimeTracking(boardId).pipe(
            map((data) =>
              TimeTrackingActions.loadUserTimeTrackingSuccess({ data })
            ),
            catchError((error) =>
              of(TimeTrackingActions.loadUserTimeTrackingFailure({ error }))
            )
          )
        )
      )
    );

    this.loadTotalTimeByUser$ = createEffect(() =>
      this.actions$.pipe(
        ofType(TimeTrackingActions.loadTotalTimeByUser),
        switchMap(({ boardId }) =>
          this.timeTrackingService.getTotalTimeByUser(boardId).pipe(
            map((data) => TimeTrackingActions.loadTotalTimeByUserSuccess({ data })),
            catchError((error) =>
              of(TimeTrackingActions.loadTotalTimeByUserFailure({ error }))
            )
          )
        )
      )
    );

    this.addTimeTracking$ = createEffect(() =>
      this.actions$.pipe(
        ofType(TimeTrackingActions.addTimeTracking),
        switchMap(({ boardId, boardCardId, totalTime, date }) =>
          this.timeTrackingService.addTimeTracking({ boardId, boardCardId, totalTime, date }).pipe(
            map(() => {
              this.toastr.success('Время успешно добавлено');
              return TimeTrackingActions.addTimeTrackingSuccess({ boardId });
            }),
            catchError(error =>
              of(TimeTrackingActions.addTimeTrackingFailure({ error }))
            )
          )
        )
      )
    );

    this.updateTimeTracking$ = createEffect(() =>
      this.actions$.pipe(
        ofType(TimeTrackingActions.updateTimeTracking),
        switchMap(({ id, totalTime, date, boardId }) =>
          this.timeTrackingService.updateTimeTracking(id, totalTime, date).pipe(
            map(() => {
              this.toastr.success('Время успешно обновлено');
              return TimeTrackingActions.updateTimeTrackingSuccess({ boardId });
            }),
            catchError(error => {
              this.toastr.error('Ошибка при обновлении времени');
              return of(TimeTrackingActions.updateTimeTrackingFailure({ error }));
            })
          )
        )
      )
    );

    this.deleteTimeTracking$ = createEffect(() =>
      this.actions$.pipe(
        ofType(TimeTrackingActions.deleteTimeTracking),
        switchMap(({ id, boardId }) =>
          this.timeTrackingService.deleteTimeTracking(id).pipe(
            map(() => {
              this.toastr.success('Трекинг удалён');
              return TimeTrackingActions.deleteTimeTrackingSuccess({ boardId });
            }),
            catchError(error => {
              this.toastr.error('Ошибка при удалении трекинга');
              return of(TimeTrackingActions.deleteTimeTrackingFailure({ error }));
            })
          )
        )
      )
    );

    this.refreshUserTimeTracking$ = createEffect(() =>
      this.actions$.pipe(
        ofType(
          TimeTrackingActions.addTimeTrackingSuccess,
          TimeTrackingActions.updateTimeTrackingSuccess,
          TimeTrackingActions.deleteTimeTrackingSuccess
        ),
        map(({ boardId }) => {
          return [
            TimeTrackingActions.loadUserTimeTracking({ boardId }),
            TimeTrackingActions.loadTotalTimeByBoard({ boardId }),
            TimeTrackingActions.loadTotalTimeByUser({ boardId })
          ];
        }),
        mergeMap(actions => actions)
      )
    );
  }
}
