import {Component, Input, OnChanges, SimpleChanges} from '@angular/core';
import {TimeTracking} from '../../../types/time-tracking.type';
import {
  addDays,
  addWeeks,
  endOfWeek, isSameDay,
  parseISO,
  startOfWeek,
  subWeeks
} from 'date-fns';
import {DatePipe, NgClass} from '@angular/common';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-week-time-tracking',
  imports: [
    DatePipe,
    RouterLink,
    NgClass,
  ],
  templateUrl: './week-time-tracking.component.html',
  styleUrl: './week-time-tracking.component.scss'
})
export class WeekTimeTrackingComponent implements OnChanges {
  @Input() userId!: number;
  @Input() trackings!: TimeTracking[];
  currentStartOfWeek: Date = startOfWeek(new Date(), { weekStartsOn: 1 });
  currentEndOfWeek: Date = endOfWeek(this.currentStartOfWeek, { weekStartsOn: 1 });
  daysOfWeekEntries: any[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['trackings']) {
      const trackings = changes['trackings'].currentValue;

      if (!trackings || trackings.length === 0) {
        this.daysOfWeekEntries = this.generateEmptyWeekEntries(this.currentStartOfWeek);
        return;
      }

      const dates: Date[] = trackings
        .map((t: TimeTracking) => parseISO(t.date))
        .sort((a: Date, b: Date) => a.getTime() - b.getTime());

      const latest = dates[dates.length - 1];

      this.currentStartOfWeek = startOfWeek(latest, { weekStartsOn: 1 });
      this.currentEndOfWeek = endOfWeek(latest, { weekStartsOn: 1 });

      this.generateWeekEntries(this.currentStartOfWeek);
    }
  }

  nextWeek() {
    this.currentStartOfWeek = addWeeks(this.currentStartOfWeek, 1);
    this.currentEndOfWeek = endOfWeek(this.currentStartOfWeek, { weekStartsOn: 1 });
    this.generateWeekEntries(this.currentStartOfWeek);
  }

  previousWeek() {
    this.currentStartOfWeek = subWeeks(this.currentStartOfWeek, 1);
    this.currentEndOfWeek = endOfWeek(this.currentStartOfWeek, { weekStartsOn: 1 });
    this.generateWeekEntries(this.currentStartOfWeek);
  }

  generateWeekEntries(startDate: Date) {
    this.daysOfWeekEntries = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(startDate, i);

      const entries = this.trackings.filter(t => isSameDay(parseISO(t.date), date));

      const totalMinutes = entries.reduce((sum, t) => {
        const time = this.normalizeTime(t.totalTime);
        return sum + (time.hours * 60 + time.minutes);
      }, 0);

      const totalTime = {
        hours: Math.floor(totalMinutes / 60),
        minutes: totalMinutes % 60
      };

      return { date, entries, totalTime };
    });
  }

// Вспомогательная функция: поддержка и строк, и объектов
  private normalizeTime(value: string | { hours: number; minutes: number }): { hours: number; minutes: number } {
    if (typeof value === 'object' && value !== null) {
      return {
        hours: value.hours ?? 0,
        minutes: value.minutes ?? 0,
      };
    }

    // Если строка вроде "3h 15m" или "30m"
    const h = value.match(/(\d+)\s*h/)?.[1] ?? '0';
    const m = value.match(/(\d+)\s*m/)?.[1] ?? '0';

    return {
      hours: parseInt(h, 10),
      minutes: parseInt(m, 10),
    };
  }

  generateEmptyWeekEntries(startDate: Date) {
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(startDate, i);
      return { date, entries: [], totalTime: { hours: 0, minutes: 0 } };
    });
  }

  getTimeColorClass(hours: number, minutes: number): string {
    const totalMinutes = hours * 60 + minutes;
    if (totalMinutes >= 480) return 'green-color';
    if (totalMinutes > 0) return 'yellow-color';
    return 'default-color';
  }

  isWeekend(date: string | Date): boolean {
    const d = typeof date === 'string' ? new Date(date) : date;
    const day = d.getDay(); // Sunday = 0, Saturday = 6
    return day === 0 || day === 6;
  }
}
