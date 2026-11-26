import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateLeadDto {
  @IsString()
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone: string;

  @IsString()
  @MinLength(1, { message: '意向课程不能为空' })
  @MaxLength(200)
  course: string;

  @IsString()
  @MaxLength(255)
  source_page: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  source_title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  source_type?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search_keyword?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  referrer?: string;

  /** 前端本地格式化时间，服务端可忽略并以服务器时间为准 */
  @IsOptional()
  @IsString()
  @MaxLength(32)
  submitted_at?: string;
}

export class QueryLeadDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  source_type?: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize?: number = 12;
}

export class UpdateLeadStatusDto {
  @IsString()
  @IsIn(['待跟进', '已联系', '已报名', '已流失'])
  status: string;
}
