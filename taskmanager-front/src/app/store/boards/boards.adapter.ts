import {createEntityAdapter} from '@ngrx/entity';
import {Board} from '../../types/board.type';

export const boardsAdapter = createEntityAdapter<Board>({
  selectId: (board) => board.id,
});
