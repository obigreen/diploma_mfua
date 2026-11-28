import {createAction, props} from '@ngrx/store';
import {CardComment} from '../../types/card-comment.type';
import {CreateComment} from '../../types/create-comment.type';

/**
 * Инициирует загрузку всех комментариев для указанной доски.
 */
export const loadCardComments = createAction(
  '[CardComments] Load Card Comments',
  props<{ boardId: number }>()
);

/**
 * Срабатывает при успешной загрузке комментариев.
 */
export const loadCardCommentsSuccess = createAction(
  '[CardComments] Load Card Comments Success',
  props<{ comments: CardComment[] }>()
);

/**
 * Срабатывает при ошибке загрузки комментариев.
 */
export const loadCardCommentsFailure = createAction(
  '[CardComments] Load Card Comments Failure',
  props<{ error: any }>()
);

/**
 * Инициирует создание нового комментария.
 */
export const createCardComment = createAction(
  '[CardComments] Create Card Comment',
  props<{ data: CreateComment }>()
);

/**
 * Срабатывает при успешном создании комментария.
 */
export const createCardCommentSuccess = createAction(
  '[CardComments] Create Card Comment Success',
  props<{ comment: CardComment }>()
);

/**
 * Срабатывает при ошибке создания комментария.
 */
export const createCardCommentFailure = createAction(
  '[CardComments] Create Card Comment Failure',
  props<{ error: any }>()
);

/**
 * Инициирует обновление текста комментария.
 */
export const updateCardComment = createAction(
  '[CardComments] Update Card Comment',
  props<{ id: number; text: string }>()
);

/**
 * Срабатывает при успешном обновлении комментария.
 */
export const updateCardCommentSuccess = createAction(
  '[CardComments] Update Card Comment Success',
  props<{ id: number; text: string }>()
);

/**
 * Срабатывает при ошибке обновления комментария.
 */
export const updateCardCommentFailure = createAction(
  '[CardComments] Update Card Comment Failure',
  props<{ error: any }>()
);

/**
 * Инициирует удаление комментария.
 */
export const deleteCardComment = createAction(
  '[CardComments] Delete Card Comment',
  props<{ id: number }>()
);

/**
 * Срабатывает при успешном удалении комментария.
 */
export const deleteCardCommentSuccess = createAction(
  '[CardComments] Delete Card Comment Success',
  props<{ id: number }>()
);

/**
 * Срабатывает при ошибке удаления комментария.
 */
export const deleteCardCommentFailure = createAction(
  '[CardComments] Delete Card Comment Failure',
  props<{ error: any }>()
);
