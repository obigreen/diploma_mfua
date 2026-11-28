import { createAction, props } from '@ngrx/store';
import {Card} from '../../types/card.type';
import {CreateCard} from '../../types/create-card.type';
import {UpdateCard} from '../../types/update-card.type';

/**
 * Инициирует загрузку карточек для указанной доски.
 */
export const loadCards = createAction(
  '[Cards] Load Cards',
  props<{ boardId: number }>()
);

/**
 * Срабатывает при успешной загрузке карточек.
 */
export const loadCardsSuccess = createAction(
  '[Cards] Load Cards Success',
  props<{ cards: Card[] }>()
);

/**
 * Срабатывает при ошибке загрузки карточек.
 */
export const loadCardsFailure = createAction(
  '[Cards] Load Cards Failure',
  props<{ error: any }>()
);

// --- Загрузка архивных карточек ---

/**
 * Инициирует загрузку архивных карточек для указанной доски.
 */
export const loadArchivedCards = createAction(
  '[Card] Load Archived Cards',
  props<{ boardId: number }>()
);

/**
 * Срабатывает при успешной загрузке карточек.
 */
export const loadArchivedCardsSuccess = createAction(
  '[Card] Load Archived Cards Success',
  props<{ archivedCards: Card[] }>()
);

/**
 * Срабатывает при ошибке загрузки карточек.
 */
export const loadArchivedCardsFailure = createAction(
  '[Card] Load Archived Cards Failure',
  props<{ error: any }>()
);

// --- Создание карточки ---

/**
 * Инициирует создание новой карточки.
 */
export const createCard = createAction(
  '[Cards] Create Card',
  props<{ data: Partial<CreateCard> }>() // <-- сразу объект CreateCard
);

/**
 * Срабатывает при успешном создании карточки.
 */
export const createCardSuccess = createAction(
  '[Cards] Create Card Success',
  props<{ card: Card }>()
);

/**
 * Срабатывает при ошибке создания карточки.
 */
export const createCardFailure = createAction(
  '[Cards] Create Card Failure',
  props<{ error: any }>()
);

/**
 * Инициирует обновление карточки.
 */
export const updateCard = createAction(
  '[Cards] Update Card',
  props<{ id: number; changes: UpdateCard, boardId: number }>()
);

/**
 * Срабатывает при успешном обновлении карточки.
 */
export const updateCardSuccess = createAction(
  '[Cards] Update Card Success',
  props<{ id: number; changes: Partial<Card>, boardId: number }>()
);

/**
 * Срабатывает при ошибке обновления карточки.
 */
export const updateCardFailure = createAction(
  '[Cards] Update Card Failure',
  props<{ error: any }>()
);

/**
 * Инициирует архивирование карточки.
 */
export const archiveCard = createAction(
  '[Cards] Archive Card',
  props<{ id: number }>()
);

/**
 * Срабатывает при успешной архивации карточки.
 */
export const archiveCardSuccess = createAction(
  '[Cards] Archive Card Success',
  props<{ card: Card }>()
);

/**
 * Срабатывает при ошибке архивации карточки.
 */
export const archiveCardFailure = createAction(
  '[Cards] Archive Card Failure',
  props<{ error: any }>()
);

/**
 * Инициирует восстановление карточки из архива.
 */
export const restoreCard = createAction(
  '[Card] Restore Card',
  props<{ id: number }>()
);

/**
 * Срабатывает при успешном восстановлении карточки.
 */
export const restoreCardSuccess = createAction(
  '[Card] Restore Card Success',
  props<{ card: Card }>()
);

/**
 * Срабатывает при ошибке восстановления карточки.
 */
export const restoreCardFailure = createAction(
  '[Card] Restore Card Failure',
  props<{ error: any }>()
);

/**
 * Инициирует удаление карточки навсегда.
 */
export const deleteCard = createAction(
  '[Card] Delete Card',
  props<{ id: number }>()
);

/**
 * Срабатывает при успешном удалении карточки.
 */
export const deleteCardSuccess = createAction(
  '[Card] Delete Card Success',
  props<{ id: number }>()
);

/**
 * Срабатывает при ошибке удаления карточки.
 */
export const deleteCardFailure = createAction(
  '[Card] Delete Card Failure',
  props<{ error: any }>()
);
