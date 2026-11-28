import {createReducer, on} from '@ngrx/store';
import * as CardsActions from './cards.actions';
import {cardsAdapter} from './cards.adapter';
import {CardsState} from './cards.selectors';
import {Card} from '../../types/card.type';
import * as AuthActions from '../auth/auth.actions';

export const initialCardsState: CardsState = cardsAdapter.getInitialState({
  loading: false,
  error: null,
  archivedCards: [],
  archivedCardsLoading: false,
  archivedCardsError: null
});

// Сам reducer
export const cardsReducer = createReducer(
  initialCardsState,

  // Получение карточек
  on(CardsActions.loadCards, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(CardsActions.loadCardsSuccess, (state, {cards}) =>
    cardsAdapter.setAll(cards, {
      ...state,
      loading: false,
      error: null
    })
  ),
  on(CardsActions.loadCardsFailure, (state, {error}) => ({
    ...state,
    loading: false,
    error: error
  })),


  // Загрузка архивных карточек
  on(CardsActions.loadArchivedCards, (state) => ({
    ...state,
    archivedCardsLoading: true,
    archivedCardsError: null
  })),

  on(CardsActions.loadArchivedCardsSuccess, (state, { archivedCards }) => ({
    ...state,
    archivedCards,
    archivedCardsLoading: false,
    archivedCardsError: null
  })),

  on(CardsActions.loadArchivedCardsFailure, (state, { error }) => ({
    ...state,
    archivedCardsLoading: false,
    archivedCardsError: error
  })),

  // Создание новой карточки
  on(CardsActions.createCardSuccess, (state, {card}) =>
    cardsAdapter.addOne(card, {
      ...state,
      loading: false,
      error: null
    })
  ),
  on(CardsActions.createCardFailure, (state, {error}) => ({
    ...state,
    loading: false,
    error: error
  })),

  // Обновление карточки
  on(CardsActions.updateCardSuccess, (state, {id, changes}) =>
    cardsAdapter.updateOne(
      {id, changes},
      {
        ...state,
        loading: false,
        error: null
      }
    )
  ),
  on(CardsActions.updateCardFailure, (state, {error}) => ({
    ...state,
    loading: false,
    error: error
  })),

  // Архивирование карточки
  on(CardsActions.archiveCardSuccess, (state, {card}) =>
    cardsAdapter.updateOne(
      {
        id: card.id,
        changes: card
      },
      state
    )
  ),

  // Восстановление карточки
  on(CardsActions.restoreCardSuccess, (state, { card }) =>
    cardsAdapter.upsertOne(card, {
      ...state,
      archivedCards: state.archivedCards.filter(c => c.id !== card.id)
    })
  ),
  on(CardsActions.restoreCardFailure, (state, { error }) => ({
    ...state,
    error
  })),

  // Удаление карточки
  on(CardsActions.deleteCardSuccess, (state, { id }) =>
    cardsAdapter.removeOne(id, {
      ...state,
      archivedCards: (state.archivedCards as Card[]).filter(c => c.id !== id)
    })
  ),
  on(CardsActions.deleteCardFailure, (state, { error }) => ({
    ...state,
    error
  })),
  on(AuthActions.logoutSuccess, () => initialCardsState)
);
