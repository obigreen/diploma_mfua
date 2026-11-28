import {createEntityAdapter, EntityAdapter} from '@ngrx/entity';
import {Column} from '../../types/column.type';

export const columnsAdapter: EntityAdapter<Column> = createEntityAdapter<Column>({
  selectId: (column: Column): number => column.id,
});
