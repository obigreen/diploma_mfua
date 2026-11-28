import { ApiProperty } from '@nestjs/swagger';

export class InviteLinkViewDto {
  @ApiProperty({
    example: 'https://example.com/board/confirm-invitation?invite-code=3f98b8c0-5c5d-4a2e-b64e-92ad65432112'
  })
  inviteLink: string;
}
