import {Component, inject, OnInit} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { loadUserProfile, loadUserProfileSuccess } from './store/auth/auth.actions';
import {Store} from '@ngrx/store';
import {environment} from '../environments/environment';
import {loadBoardsSuccess, loadBoardByIdSuccess} from './store/boards/boards.actions';
import {loadBoardMembersSuccess} from './store/board-members/board-members.actions';
import {loadColumnsSuccess} from './store/columns/columns.actions';
import {loadCardsSuccess} from './store/cards/cards.actions';
import {demoBoard, demoBoardMember, demoCards, demoColumn} from './core/demo/demo-data';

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
    if (environment.demoMode) {
      this.store.dispatch(loadUserProfileSuccess({user: {
        userId: 1,
        fullName: 'Сергей Будякин',
        username: 'demo',
        email: '',
        roleName: 'admin'
      }}));
      this.store.dispatch(loadBoardsSuccess({boards: [demoBoard]}));
      this.store.dispatch(loadBoardByIdSuccess({board: demoBoard}));
      this.store.dispatch(loadBoardMembersSuccess({members: [demoBoardMember]}));
      this.store.dispatch(loadColumnsSuccess({columns: [demoColumn]}));
      this.store.dispatch(loadCardsSuccess({cards: demoCards}));
    } else {
      this.store.dispatch(loadUserProfile());
    }
  }
}
