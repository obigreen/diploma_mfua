import {inject, Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree} from '@angular/router';
import {filter, map, Observable, switchMap, take} from 'rxjs';
import {ToastrService} from 'ngx-toastr';
import {selectIsLoggedIn, selectIsUserProfileLoaded} from '../../../store/auth/auth.selectors';
import {Store} from '@ngrx/store';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  private store: Store = inject(Store);
  private router: Router = inject(Router);
  private toastr: ToastrService = inject(ToastrService);

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean | UrlTree> {
    return this.store.select(selectIsUserProfileLoaded).pipe(
      filter(loaded => loaded), 
      switchMap(() => this.store.select(selectIsLoggedIn)),
      take(1),
      map((isLoggedIn) => {
        if (!isLoggedIn) {
          this.toastr.error('Для доступа необходимо авторизоваться');
          return this.router.createUrlTree(['/login']);
        }
        return true;
      })
    );
  }
}
