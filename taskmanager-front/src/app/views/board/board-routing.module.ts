import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {BoardsComponent} from './boards/boards.component';
import { BoardsArchiveComponent } from './boards-archive/boards-archive.component';
import { AuthGuard } from '../../core/auth/guards/auth.guard';
import { BoardComponent } from './board/board.component';
import {BoardAdminComponent} from './board-admin/board-admin.component';
import { ColumnsArchiveComponent } from './columns-archive/columns-archive.component';
import {CardsArchiveComponent} from './cards-archive/cards-archive.component';
import {ConfirmInvitationComponent} from './confirm-invitation/confirm-invitation.component';
import {RoleGuard} from '../../core/auth/guards/role.guard';
import {BoardMemberGuard} from '../../core/auth/guards/board-member.guard';

let routes: Routes = [
  {path: 'boards', component: BoardsComponent, canActivate: [AuthGuard], title: 'Доски | TaskManager'},
  {path: 'boards/archive', component: BoardsArchiveComponent, title: 'Архив досок | TaskManager', canActivate: [AuthGuard]},
  {path: 'board/:id', component: BoardComponent, canActivate: [BoardMemberGuard]},
  {path: 'board/:id/board-admin', component: BoardAdminComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['admin', 'super-admin'] }},
  {path: 'board/:id/columns-archive', component: ColumnsArchiveComponent, canActivate: [AuthGuard]},
  {path: 'board/:id/cards-archive', component: CardsArchiveComponent, canActivate: [AuthGuard]},
  {path: 'confirm-invitation', component: ConfirmInvitationComponent, canActivate: [AuthGuard]},
];

@NgModule({
  exports: [RouterModule],
  imports: [RouterModule.forChild(routes)],
})
export class BoardRoutingModule {}
