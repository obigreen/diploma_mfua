import {createFeatureSelector, createSelector, MemoizedSelector} from '@ngrx/store';
import {cardsAdapter} from './cards.adapter';
import {EntityState} from '@ngrx/entity';
import {Card} from '../../types/card.type';

/**
 * Интерфейс состояния карточек в Store.
 *
 * Расширяет EntityState для хранения всех карточек, а также добавляет состояния для загрузки, ошибок и архивных карточек.
 */
export interface CardsState extends EntityState<Card> {
  loading: boolean;
  error: string | null;
  archivedCards: Card[];
  archivedCardsLoading: boolean;
  archivedCardsError: string | null;
}

/**
 * Селектор для получения состояния карточек из глобального состояния приложения.
 */
export const selectCardsState: MemoizedSelector<object, CardsState> = createFeatureSelector<CardsState>('cards');

/**
 * Стандартные селекторы для карточек, сгенерированные через EntityAdapter.
 */
const { selectAll } = cardsAdapter.getSelectors();

/**
 * Селектор для получения списка всех карточек (активных и архивных вместе).
 */
export const selectAllCards: MemoizedSelector<object, Card[]> = createSelector(
  selectCardsState,
  selectAll
);

/**
 * Селектор для получения конкретной карточки по её id.
 *
 * @param cardId - Идентификатор карточки
 * @returns Селектор, который вернёт карточку или undefined
 */
export const selectCardById = (cardId: number): MemoizedSelector<object, Card | undefined> => createSelector(
  selectCardsState,
  (state: CardsState): Card | undefined => state.entities[cardId]
);

/**
 * Селектор для получения списка всех архивных карточек.
 */
export const selectArchivedCards: MemoizedSelector<object, Card[]> = createSelector(
  selectCardsState,
  (state: CardsState): Card[] => state.archivedCards
)
