import { createReducer, on } from '@ngrx/store';
import {cardCommentsAdapter} from './card-comments.adapter';
import {CardCommentsState} from './card-comments.selectors';
import * as CardCommentsActions from './card-comments.actions';
import * as AuthActions from '../auth/auth.actions';

export const initialCardCommentsState: CardCommentsState = cardCommentsAdapter.getInitialState({
  loading: false,
  error: null,
});

/**
 * Редьюсер для управления состоянием комментариев карточек.
 */
export const cardCommentsReducer = createReducer(
  initialCardCommentsState,

  // Загрузка комментариев
  on(CardCommentsActions.loadCardComments, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(CardCommentsActions.loadCardCommentsSuccess, (state, { comments }) =>
    cardCommentsAdapter.setAll(comments, {
      ...state,
      loading: false,
      error: null,
    })
  ),
  on(CardCommentsActions.loadCardCommentsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Создание комментария
  on(CardCommentsActions.createCardCommentSuccess, (state, { comment }) =>
    cardCommentsAdapter.addOne(comment, {
      ...state,
      loading: false,
      error: null
    })
  ),
  on(CardCommentsActions.createCardCommentFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Обновление комментария
  on(CardCommentsActions.updateCardCommentSuccess, (state, { id, text }) =>
    cardCommentsAdapter.updateOne(
      {
        id,
        changes: { text }
      },
      {
        ...state,
        loading: false,
        error: null
      }
    )
  ),
  on(CardCommentsActions.updateCardCommentFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Удаление комментария
  on(CardCommentsActions.deleteCardCommentSuccess, (state, { id }) =>
    cardCommentsAdapter.removeOne(id, {
      ...state,
      loading: false,
      error: null
    })
  ),
  on(CardCommentsActions.deleteCardCommentFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(AuthActions.logoutSuccess, () => initialCardCommentsState)
);
