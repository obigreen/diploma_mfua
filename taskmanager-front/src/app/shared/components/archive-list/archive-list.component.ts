import {Component, EventEmitter, Input, Output} from '@angular/core';
import {Card} from '../../../types/card.type';
import {Column} from '../../../types/column.type';
import {Board} from '../../../types/board.type';

@Component({
  selector: 'app-archive-list',
  imports: [],
  templateUrl: './archive-list.component.html',
  styleUrl: './archive-list.component.scss'
})
export class ArchiveListComponent {
  @Input() type: 'boards' | 'columns' | 'tasks' = 'tasks';
  @Input() items: Card[]|Column[]|Board[] = [];

  @Output() restore: EventEmitter<number> = new EventEmitter<number>();
  @Output() delete: EventEmitter<number> = new EventEmitter<number>();
}
