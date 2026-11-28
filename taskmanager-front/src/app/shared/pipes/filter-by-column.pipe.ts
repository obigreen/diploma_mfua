import { Pipe, PipeTransform } from '@angular/core';
import {Card} from '../../types/card.type';

@Pipe({ name: 'filterByColumn', standalone: true })
export class FilterByColumnPipe implements PipeTransform {
  transform(cards: Card[] | null, columnId: number): Card[] {
    return cards?.filter(card => card.boardColumnId === columnId && !card.deletedAt) ?? [];
  }
}

