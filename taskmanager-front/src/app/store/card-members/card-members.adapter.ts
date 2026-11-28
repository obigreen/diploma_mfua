import {createEntityAdapter, EntityAdapter} from '@ngrx/entity';
import {CardMember} from '../../types/card-member.type';

export const cardMembersAdapter: EntityAdapter<CardMember> = createEntityAdapter<CardMember>({
  selectId: (member) => member.id,
});
