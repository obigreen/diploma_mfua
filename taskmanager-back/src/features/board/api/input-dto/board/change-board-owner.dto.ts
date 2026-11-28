import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class ChangeBoardOwnerDto {
  @ApiProperty({
    example: 4,
    description: 'The unique identifier of the current owner of the board.'
  })
  @IsNumber()
  previousOwnerId: number;

  @ApiProperty({
    example: 23,
    description: 'The unique identifier of the new owner to whom the board ownership is being transferred.'
  })
  @IsNumber()
  newOwnerId: number;
}
