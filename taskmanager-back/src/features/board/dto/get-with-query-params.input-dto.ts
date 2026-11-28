import { IsBoolean, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class GetWithQueryParams {
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  fromArchive?: boolean;

  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  onlyMy?: boolean;
}
