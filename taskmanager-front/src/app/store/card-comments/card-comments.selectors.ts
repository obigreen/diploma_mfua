import {EntityState} from '@ngrx/entity';
import {CardComment} from '../../types/card-comment.type';
import {createFeatureSelector, createSelector} from '@ngrx/store';
import {cardCommentsAdapter} from './card-comments.adapter';

/**
 * Состояние комментариев карточек.
 */
export interface CardCommentsState extends EntityState<CardComment> {
  loading: boolean;
  error: string | null;
}

/**
 * Селектор для получения состояния комментариев карточек.
 */
export const selectCardCommentsState = createFeatureSelector<CardCommentsState>('cardComments');

/**
 * Стандартные селекторы, сгенерированные адаптером.
 */
const { selectAll, selectEntities } = cardCommentsAdapter.getSelectors(selectCardCommentsState);

/**
 * Селектор для получения всех комментариев.
 */
export const selectAllCardComments = selectAll;

/**
 * Селектор для получения комментариев конкретной карточки.
 *
 * @param boardCardId - Идентификатор карточки
 */
export const selectCommentsByCardId = (boardCardId: number) => createSelector(
  selectAllCardComments,
  (comments) =>
    comments
      .filter(comment => comment.boardCardId === boardCardId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
);
