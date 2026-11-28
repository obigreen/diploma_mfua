import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResendConfirmationCodeDto {
  @ApiProperty({
    example: 'user@example.com',
    description:
      'Email address of the user requesting a new confirmation code. The email must be valid and already registered in the system.'
  })
  @IsEmail({}, { message: 'Invalid email format' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;
}
