import { IsBoolean, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
export class GetBoardColumnsWithQueryParams {
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  onlyArchived?: boolean;
}
