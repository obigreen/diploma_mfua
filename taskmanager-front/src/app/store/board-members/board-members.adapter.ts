import {createEntityAdapter} from '@ngrx/entity';
import {BoardMember} from '../../types/board-member.type';

export const boardMembersAdapter = createEntityAdapter<BoardMember>({
  selectId: member => member.memberId
});
