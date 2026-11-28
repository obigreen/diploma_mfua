import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {RoleGuard} from '../../core/auth/guards/role.guard';
import {UsersComponent} from './users/users.component';

let routes: Routes = [
  {path: 'users', component: UsersComponent, title: 'Пользователи | TaskManager', canActivate: [RoleGuard], data: { roles: ['super-admin'] }},
];

@NgModule({
  exports: [RouterModule],
  imports: [RouterModule.forChild(routes)],
})
export class AdminRoutingModule {}
