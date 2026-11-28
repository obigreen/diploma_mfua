import {Component, inject, OnInit} from '@angular/core';
import {ActivatedRoute, Params, Router} from '@angular/router';
import {InviteLinkService} from '../../../shared/services/invite-link.service';
import {ToastrService} from 'ngx-toastr';
import {DefaultResponse} from '../../../types/default-response.type';

@Component({
  selector: 'app-confirm-invitation',
  imports: [],
  template: ''
})
export class ConfirmInvitationComponent implements OnInit {
  // Сервисы
  private route: ActivatedRoute = inject(ActivatedRoute);
  private router: Router = inject(Router);
  private inviteLinkService: InviteLinkService = inject(InviteLinkService);
  private toastr: ToastrService = inject(ToastrService);

  ngOnInit(): void {
    this.route.queryParams.subscribe((params: Params): void => {
      const inviteCode = params['invite-code'];
      if (inviteCode) {
        this.confirmInvitation(inviteCode);
      } else {
        this.router.navigate(['/boards']);
        this.toastr.error('Произошла ошибка при переходе по ссылке-подтверждения. Напишите в поддержку');
      }
    });
  }

  /**
   * Подтверждает приглашение на доску по коду.
   *
   * Отправляет запрос на сервер с кодом приглашения. Если код валиден, пользователь добавляется на доску
   * и происходит редирект на соответствующую страницу доски. В случае ошибки — перенаправление на список досок
   * и показ сообщения об ошибке.
   *
   * @param inviteCode - уникальный код приглашения
   * @returns void
   */
  confirmInvitation(inviteCode: string): void {
    this.inviteLinkService.confirmInvitationToTheBoard(inviteCode).subscribe({
      next: (data: {boardId: number} | DefaultResponse): void => {
        if ('boardId' in data) {
          this.router.navigate([`/board/${data.boardId}`]);
          this.toastr.success('Приглашение подтверждено!');
        }
      },
      error: (): void => {
        this.router.navigate(['/boards']);
        this.toastr.error('Ссылка-приглашение не действительна. Напишите в поддержку');
      }
    })
  }
}
