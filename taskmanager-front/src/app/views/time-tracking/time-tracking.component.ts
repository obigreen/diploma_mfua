import {Component, inject, OnInit} from '@angular/core';
import {SectionHeaderComponent} from "../../shared/components/section-header/section-header.component";
import {BreadcrumbItem} from '../../types/breadcramb-item.type';
import {NgSelectComponent} from '@ng-select/ng-select';
import {FormsModule} from '@angular/forms';
import {Store} from '@ngrx/store';
import {selectAllUsers} from '../../store/users/user.selectors';
import {User} from '../../types/user.type';
import {AsyncPipe} from '@angular/common';
import {loadAllUsers} from '../../store/users/user.actions';
import {
  selectUserTimeTrackingForUser,
} from '../../store/time-tracking/time-tracking.selectors';
import {loadAllTimeTrackings} from '../../store/time-tracking/time-tracking.actions';
import {WeekTimeTrackingComponent} from '../../shared/components/week-time-tracking/week-time-tracking.component';
import {Observable} from 'rxjs';
import {TimeTracking} from '../../types/time-tracking.type';
import {selectUser} from '../../store/auth/auth.selectors';
import {UserAvatarComponent} from '../../shared/components/user-avatar/user-avatar.component';
import {UserInfo} from '../../types/user-info.type';

@Component({
  selector: 'app-time-tracking',
  imports: [
    SectionHeaderComponent,
    NgSelectComponent,
    FormsModule,
    WeekTimeTrackingComponent,
    AsyncPipe,
    UserAvatarComponent
  ],
  templateUrl: './time-tracking.component.html',
  styleUrl: './time-tracking.component.scss'
})
export class TimeTrackingComponent implements OnInit {
  // Заголовок и хлебные крошки
  title: string = 'Учет времени';
  breadcrumbs: BreadcrumbItem[] = [
    { label: 'Учет времени', url: '/time-tracking' },
  ];

  private store: Store = inject(Store);

  currentUser!: UserInfo;
  timeTrackings$!: Observable<TimeTracking[]>;
  users: User[] = [];
  selectedUserId: number | null = null;
  fullName: string = '';
  extraClass: string = 'big'

  ngOnInit() {
    this.store.dispatch(loadAllUsers());
    this.store.dispatch(loadAllTimeTrackings());

    this.store.select(selectAllUsers).subscribe((users: User[]) => {
      this.users = users.map(u => ({
        ...u,
        fullName: `${u.firstName} ${u.lastName}`
      }));
    });

    this.store.select(selectUser).subscribe(user => {
      if (user) {
        this.currentUser = user;
        if (!this.selectedUserId) {
          this.selectedUserId = user.userId;
          this.fullName = user.fullName;
          this.onUserChange(user.userId);
        }
      }
    });
  }

  onUserChange(id: number): void {
    console.log(id)
    this.selectedUserId = id;
    this.timeTrackings$ = this.store.select(selectUserTimeTrackingForUser(this.selectedUserId));
  }
}
