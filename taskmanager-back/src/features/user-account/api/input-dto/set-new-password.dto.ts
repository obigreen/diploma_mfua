import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SetNewPasswordDto {
  @ApiProperty({
    example: 'NewSecurePass123',
    description: 'The new password the user wants to set. Must be between 6 and 20 characters long.',
    minLength: 6,
    maxLength: 20
  })
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  @MaxLength(20, { message: 'Password cannot exceed 20 characters' })
  newPassword: string;

  @ApiProperty({
    example: 'b7f3a2d1-4c5e-6a7b-8c9d-0e1f2g3h4i5j',
    description:
      'The unique recovery code received via email. This code is required to verify the password reset request.'
  })
  @IsString()
  @IsNotEmpty({ message: 'Confirmation code is required' })
  recoveryCode: string;
}
