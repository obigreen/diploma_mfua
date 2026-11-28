import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { BoardActionType } from '../../../domain/board-action';

export class CreateBoardActionDto {
  @ApiProperty({ example: 1, description: 'Идентификатор доски, к которой относится действие' })
  @IsNumber()
  @IsNotEmpty()
  boardId: number;

  @ApiProperty({ example: 2, description: 'Идентификатор пользователя, совершившего действие' })
  @IsNumber()
  @IsNotEmpty()
  userId: number;

  @ApiProperty({ example: 'CREATE_CARD', description: 'Тип действия (например, создание карточки, перемещение и т. д.)' })
  @IsString()
  @IsNotEmpty()
  actionType: BoardActionType;

  @ApiProperty({ example: 'Карточка перемещена из колоки А в колонку Б', description: 'Дополнительные сведения о действии' })
  @IsString()
  details: string;
}
