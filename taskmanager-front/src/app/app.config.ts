import {ApplicationConfig, importProvidersFrom, LOCALE_ID, provideZoneChangeDetection} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import {provideAnimations} from '@angular/platform-browser/animations';
import {provideToastr} from 'ngx-toastr';
import {provideHttpClient, withInterceptors} from '@angular/common/http';
import {authTokenInterceptor} from './core/auth/auth.interceptor';
import {blockDemoNetworkInterceptor} from './core/demo/block-demo-network.interceptor';
import {environment} from '../environments/environment';
import {NgxDaterangepickerMd} from 'ngx-daterangepicker-material';
import {provideStore} from '@ngrx/store';
import {provideEffects} from '@ngrx/effects';
import {provideStoreDevtools} from '@ngrx/store-devtools';
import {CardsEffects} from './store/cards/cards.effects';
import {appReducers} from './store/app.state';
import {CardCommentsEffects} from './store/card-comments/card-comments.effects';
import {CardMembersEffects} from './store/card-members/card-members.effects';
import {ColumnsEffects} from './store/columns/columns.effects';
import {BoardsEffects} from './store/boards/boards.effects';
import {BoardMembersEffects} from './store/board-members/board-members.effects';
import {InviteLinkEffects} from './store/invite-link/invite-link.effects';
import {AuthEffects} from './store/auth/auth.effects';
import {UserEffects} from './store/users/user.effects';
import {TimeTrackingEffects} from './store/time-tracking/time-tracking.effects';
import {BoardActionEffects} from './store/board-action/board-action.effects';
import { registerLocaleData } from '@angular/common';
import localeRu from '@angular/common/locales/ru';

registerLocaleData(localeRu, 'ru');

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: LOCALE_ID, useValue: 'ru' },
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([
      environment.demoMode ? blockDemoNetworkInterceptor : authTokenInterceptor
    ])),
    provideAnimations(),
    importProvidersFrom(NgxDaterangepickerMd.forRoot()),
    provideToastr({
      positionClass: 'toast-bottom-center',
      timeOut: 3000,
      preventDuplicates: true
    }),
    provideStore(appReducers),
    provideEffects(environment.demoMode ? [] : [
      AuthEffects,
      UserEffects,
      BoardsEffects,
      InviteLinkEffects,
      BoardMembersEffects,
      ColumnsEffects,
      CardsEffects,
      CardCommentsEffects,
      CardMembersEffects,
      TimeTrackingEffects,
      BoardActionEffects
    ]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: false
    })
  ]
};
