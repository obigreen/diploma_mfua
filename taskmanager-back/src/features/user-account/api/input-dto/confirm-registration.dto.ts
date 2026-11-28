import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConfirmRegistrationDto {
  @ApiProperty({
    example: 'string'
  })
  @IsString()
  @IsNotEmpty({ message: 'Confirmation code is required' })
  code: string;
}
