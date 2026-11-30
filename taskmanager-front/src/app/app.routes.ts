import {Routes} from '@angular/router';
import {LayoutComponent} from './views/layout/layout.component';
import {AuthGuard} from './core/auth/guards/auth.guard';
import {TimeTrackingComponent} from './views/time-tracking/time-tracking.component';
import {MainComponent} from './views/main/main.component';
import {environment} from '../environments/environment';

const applicationRoutes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    canActivate: environment.demoMode ? [] : [AuthGuard],
    children: [
      ...(environment.demoMode ? [{path: '', pathMatch: 'full' as const, redirectTo: 'main'}] : []),
      {
        path: 'main', component: MainComponent, title: 'Главная | TaskManager'
      },
      {
        path: '', loadChildren: () =>
          import('./views/board/board-routing.module').then(m => m.BoardRoutingModule),
      },
      {
        path: 'time-tracking', component: TimeTrackingComponent, title: 'Учет времени | TaskManager'
      },
      {
        path: 'admin', loadChildren: () =>
          import('./views/admin/admin-routing.module').then(m => m.AdminRoutingModule),
      },
    ],
  },
  {
    path: '', loadChildren: () =>
      import('./views/user-account/user-routing.module').then(m => m.UserRoutingModule),
  },
  {path: '**', redirectTo: 'boards'}
];

export const routes: Routes = environment.demoMode
  ? [applicationRoutes[0], {path: '**', redirectTo: 'main'}]
  : applicationRoutes;
