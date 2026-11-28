import {Component, EventEmitter, Input, Output} from '@angular/core';
import {NgSelectComponent} from '@ng-select/ng-select';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-card-select',
  imports: [
    NgSelectComponent,
    FormsModule
  ],
  templateUrl: './card-select.component.html',
  styleUrl: './card-select.component.scss'
})
export class CardSelectComponent {
  @Input() items: any[] = [];
  @Input() bindLabel: string = 'label';
  @Input() bindValue: string = 'value';
  @Input() placeholder: string = 'Выберите значение';
  @Input() multiple: boolean = false;
  @Input() selected: any;
  @Output() selectedChange = new EventEmitter<any>();
  @Input() clearable: boolean = false;

  /**
   * Обработчик изменения выбранного значения в селекте.
   * Обновляет локальное значение selected новым выбранным элементом (или элементами), и эмитит событие selectedChange,
   * чтобы родительский компонент мог получить новое значение.
   *
   * @param value Новое выбранное значение (или массив значений при multiple = true).
   * @returns {void}
   */
  onChange(value: any): void {
    this.selected = value;
    this.selectedChange.emit(value);
  }
}
