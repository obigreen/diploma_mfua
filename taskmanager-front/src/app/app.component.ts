import {Component, inject, OnInit} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { loadUserProfile } from './store/auth/auth.actions';
import {Store} from '@ngrx/store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'taskManager';

  private store: Store = inject(Store);

  ngOnInit(): void {
    this.store.dispatch(loadUserProfile());
  }
}
