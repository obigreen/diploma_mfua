import {HttpInterceptorFn} from '@angular/common/http';
import {throwError} from 'rxjs';

/** Keep the static GitHub Pages preview from calling the unavailable backend. */
export const blockDemoNetworkInterceptor: HttpInterceptorFn = (request) =>
  throwError(() => new Error(`Network requests are disabled in demo mode: ${request.url}`));
