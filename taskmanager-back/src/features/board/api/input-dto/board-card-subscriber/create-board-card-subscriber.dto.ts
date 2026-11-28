import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class CreateBoardCardSubscriberDto {
  @ApiProperty({
    example: 1,
    description: 'Уникальный id карточки, на обновления которой подписывается пользователь'
  })
  @IsNumber()
  boardCardId: number;

  @ApiProperty({
    example: 2,
    description: 'Уникальный id пользователя, которые подписывается на обновления карточки'
  })
  @IsNumber()
  userId: number;

  // @ApiProperty({
  //   example: '2025-02-19T12:34:56.789Z',
  //   description: 'Дата и время, когда пользователь подписался на обновления карточки'
  // })
  // @IsOptional()
  // @IsString()
  // subscribeAt: string;
}
