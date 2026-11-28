import {createEntityAdapter, EntityAdapter} from '@ngrx/entity';
import {CardComment} from '../../types/card-comment.type';

/**
 * Адаптер для управления коллекцией карточек в состоянии Store.
 *
 * Позволяет использовать стандартные методы (addOne, updateOne, removeOne и др.) для удобного и эффективного управления
 * сущностями. selectId указывает, что уникальный идентификатор карточки — это поле id.
 */
export const cardCommentsAdapter: EntityAdapter<CardComment> = createEntityAdapter<CardComment>({
  selectId: (comment) => comment.id,
});
