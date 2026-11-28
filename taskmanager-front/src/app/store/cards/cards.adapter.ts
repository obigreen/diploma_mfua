import {createEntityAdapter, EntityAdapter} from '@ngrx/entity';
import {Card} from '../../types/card.type';

/**
 * Адаптер для управления коллекцией карточек в состоянии Store.
 *
 * Позволяет использовать стандартные методы (addOne, updateOne, removeOne и др.) для удобного и эффективного управления
 * сущностями. selectId указывает, что уникальный идентификатор карточки — это поле id.
 */
export const cardsAdapter: EntityAdapter<Card> = createEntityAdapter<Card>({
  selectId: (card: Card): number => card.id
});
