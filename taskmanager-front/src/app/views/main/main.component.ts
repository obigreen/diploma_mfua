import {Component, inject, OnInit} from '@angular/core';
import {Store} from '@ngrx/store';
import {Observable} from 'rxjs';
import {UserInfo} from '../../types/user-info.type';
import {selectUser} from '../../store/auth/auth.selectors';

@Component({
  selector: 'app-main',
  imports: [],
  templateUrl: './main.component.html',
  styleUrl: './main.component.scss'
})
export class MainComponent implements OnInit {
  currentUser$!: Observable<UserInfo | null>;

  private store: Store = inject(Store);

  ngOnInit(): void {
    this.currentUser$ = this.store.select(selectUser);
  }
}
