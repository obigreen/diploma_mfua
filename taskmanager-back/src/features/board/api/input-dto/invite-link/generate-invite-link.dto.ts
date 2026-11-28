import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class GenerateInviteLinkDto {
  @ApiProperty({
    example: '3f98b8c0-5c5d-4a2e-b64e-92ad65432112',
    description: 'A unique invite code used to generate an invitation link.',
    type: String
  })
  @IsString()
  inviteCode: string;
}
