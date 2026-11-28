import { PartialType } from '@nestjs/mapped-types';
import { UpdateBoardColumnDto } from './update-board-column.dto';

export class PartialUpdateBoardColumnDto extends PartialType(UpdateBoardColumnDto) {}
