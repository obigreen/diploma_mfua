import {Directive, inject, Input, TemplateRef, ViewContainerRef} from '@angular/core';
import {selectUserRole} from '../../store/auth/auth.selectors';
import {Store} from '@ngrx/store';

@Directive({
  selector: '[hasRole]'
})
export class HasRoleDirective {
  private userRole: string | null = null;

  private templateRef = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);
  private store: Store = inject(Store);

  @Input()
  set hasRole(allowedRoles: string[]) {
    this.store.select(selectUserRole).subscribe(role => {
      this.userRole = role as string;
      this.updateView(allowedRoles);
    });
  }

  private updateView(allowedRoles: string[]) {
    this.viewContainer.clear();
    if (allowedRoles.includes(this.userRole!)) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}
