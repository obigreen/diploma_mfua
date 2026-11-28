import {RouterModule, Routes} from '@angular/router';
import { LoginComponent } from './login/login.component';
import { SignupComponent } from './signup/signup.component';
import {AuthForwardGuard} from '../../core/auth/guards/auth-forward.guard';
import {NgModule} from '@angular/core';

const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [AuthForwardGuard] },
  // { path: 'signup', component: SignupComponent, canActivate: [AuthForwardGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule {}
