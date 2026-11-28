import { IsBoolean, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class DeleteWithQueryParams {
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  moveToArchive?: boolean;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  isArchived?: boolean;
}
