import {inject, Injectable} from "@angular/core";
import {ActivatedRouteSnapshot, CanActivate, Router} from '@angular/router';
import {Store} from '@ngrx/store';
import {map, Observable, tap} from "rxjs";
import {selectUserRole} from '../../../store/auth/auth.selectors';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  private store = inject(Store);
  private router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
    const allowedRoles = route.data['roles'] as string[];

    return this.store.select(selectUserRole).pipe(
      map(role => allowedRoles.includes(role as string)),
      tap(hasAccess => {
        if (!hasAccess) this.router.navigate(['/forbidden']);
      })
    );
  }
}
