import { ApiProperty } from '@nestjs/swagger';
import { BoardMember } from '../../domain/board-member';
import { BoardCardMember } from '../../domain/board-card-member';
import { BoardCardSubscriber } from '../../domain/board-card-subscriber';

export class BoardCardSubscriberViewDto {
  @ApiProperty({
    example: 1,
    description: 'Уникальный id записи'
  })
  id: number;

  @ApiProperty({
    example: 1,
    description: 'Уникальный id карточки, на обновления которой подписывается пользователь'
  })
  boardCardId: number;

  @ApiProperty({
    example: 2,
    description: 'Уникальный id пользователя, которые подписывается на обновления карточки'
  })
  subscriberId: number;

  @ApiProperty({
    description: 'Дата и время, когда пользователь подписался на обновления карточки',
    example: '2023-10-01T00:00:00Z'
  })
  subscribeAt: Date;

  static mapToView(boardCardSubscriber: BoardCardSubscriber): BoardCardSubscriberViewDto {
    const boardCardSubscriberViewDto: BoardCardSubscriberViewDto = new BoardCardSubscriberViewDto();

    boardCardSubscriberViewDto.id = boardCardSubscriber.id;
    boardCardSubscriberViewDto.boardCardId = boardCardSubscriber.board_card.id;
    boardCardSubscriberViewDto.subscriberId = boardCardSubscriber.user.id;
    boardCardSubscriberViewDto.subscribeAt = boardCardSubscriber.subscribe_at;

    return boardCardSubscriberViewDto;
  }
}
