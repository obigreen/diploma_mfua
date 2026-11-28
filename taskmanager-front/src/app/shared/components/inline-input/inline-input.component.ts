import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-inline-input',
  imports: [
    FormsModule,
    NgClass
  ],
  templateUrl: './inline-input.component.html',
  styleUrl: './inline-input.component.scss'
})
export class InlineInputComponent implements OnInit {
  // Текст плейсхолдера
  @Input() placeholder: string = 'Введите текст';

  // Начальное значение (если редактируем)
  @Input() initialValue: string = '';

  // Максимальная длина ввода
  @Input() maxLength: number = 50;

  // Класс иконки подтверждения (по умолчанию галочка)
  @Input() confirmIcon: string = 'fa-check';

  // Класс иконки отмены (по умолчанию крестик)
  @Input() cancelIcon: string = 'fa-times';

  // Эмит события подтверждения ввода
  @Output() confirm: EventEmitter<string> = new EventEmitter<string>();

  // Эмит события отмены ввода
  @Output() cancel: EventEmitter<void> = new EventEmitter<void>();

  // Локальное значение поля
  value: string = '';

  ngOnInit(): void {
    this.value = this.initialValue || '';
  }

  /**
   * Подтверждает ввод: обрезает пробелы и эмитит значение, если оно непустое.
   *
   * @returns {void}
   */
  onConfirm(): void {
    const trimmed = this.value.trim();
    if (trimmed) {
      this.confirm.emit(trimmed);
    }
  }

  /**
   * Эмитит событие отмены действия.
   *
   * @returns {void}
   */
  onCancel(): void {
    this.cancel.emit();
  }
}
