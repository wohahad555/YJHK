import { IsOptional, IsString, MaxLength } from 'class-validator';

export class QuerySearchDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  q?: string;
}
