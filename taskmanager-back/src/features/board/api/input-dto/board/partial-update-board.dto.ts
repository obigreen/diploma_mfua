import { PartialType } from '@nestjs/mapped-types';
import { UpdateBoardDto } from './update-board.dto';

export class PartialUpdateBoardDto extends PartialType(UpdateBoardDto) {}
