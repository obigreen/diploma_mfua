import {inject, Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree} from '@angular/router';
import {map, Observable, take} from 'rxjs';
import {Store} from '@ngrx/store';
import {selectIsLoggedIn} from '../../../store/auth/auth.selectors';

@Injectable({
  providedIn: 'root'
})
export class AuthForwardGuard implements CanActivate {
  private store: Store = inject(Store);
  private router: Router = inject(Router);

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return this.store.select(selectIsLoggedIn).pipe(
      take(1),
      map((isLoggedIn: boolean) => {
        if (isLoggedIn) {
          return this.router.createUrlTree(['/boards']);
        }
        return true;
      })
    );
  }
}
