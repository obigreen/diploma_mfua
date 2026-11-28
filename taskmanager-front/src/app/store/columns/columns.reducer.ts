import {createReducer, on} from '@ngrx/store';
import {Column} from '../../types/column.type';
import * as ColumnsActions from './columns.actions';
import {EntityState} from '@ngrx/entity';
import {columnsAdapter} from './columns.adapter';
import * as AuthActions from '../auth/auth.actions';

export interface ColumnsState extends EntityState<Column> {
    loading: boolean;
    error: any;
    archivedColumns: Column[]
}

export const initialColumnsState: ColumnsState = columnsAdapter.getInitialState({
    loading: false,
    error: null,
    archivedColumns: []
});

export const columnsReducer = createReducer(
    initialColumnsState,

    on(ColumnsActions.loadColumns, (state) => ({
        ...state,
        loading: true
    })),
    on(ColumnsActions.loadColumnsSuccess, (state, {columns}) =>
        columnsAdapter.setAll(columns, {
            ...state,
            loading: false,
            error: null
        })
    ),
    on(ColumnsActions.loadColumnsFailure, (state, {error}) => ({
            ...state,
            loading: false, error
        })),

    on(ColumnsActions.createColumnSuccess, (state, {column}) =>
        columnsAdapter.addOne(column, {
            ...state
        })
    ),
    on(ColumnsActions.createColumnFailure, (state, {error}) => ({
        ...state,
        error
    })),

    on(ColumnsActions.updateColumnSuccess, (state, {column}) =>
        columnsAdapter.updateOne(
            {id: column.id, changes: column},
            {...state, loading: false}
        )
    ),

    on(ColumnsActions.loadArchivedColumnsSuccess, (state, {columns}) => ({
        ...state,
        archivedColumns: columns,
        loading: false,
        error: null
    })),

    on(ColumnsActions.restoreColumnSuccess, (state, {column}) =>
        columnsAdapter.addOne(column, {
            ...state,
            archivedColumns: state.archivedColumns.filter(c => c.id !== column.id),
        })
    ),

    on(ColumnsActions.deleteColumnSuccess, (state, { columnId }) =>
        columnsAdapter.removeOne(columnId, {
            ...state,
            archivedColumns: state.archivedColumns.filter(c => c.id !== columnId),
        })
    ),

    on(ColumnsActions.archiveColumnSuccess, (state, { column }) =>
        columnsAdapter.updateOne({ id: column.id, changes: column }, { ...state })
    ),
  on(AuthActions.logoutSuccess, () => initialColumnsState)
);
