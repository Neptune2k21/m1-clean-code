import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateCardDto {
  @IsString()
  readonly module: string;

  @IsString()
  readonly metric: string;

  @IsNumber({ allowNaN: false, allowInfinity: false })
  readonly threshold: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  readonly tags?: string[] | null;
}

export class StartReviewSessionDto {
  @IsOptional()
  @IsString()
  readonly date?: string | null;
}

export class MeasureRequestDto {
  @IsNumber({ allowNaN: false, allowInfinity: false })
  readonly measuredValue: number;
}

export class ReviewRequestDto extends MeasureRequestDto {
  @IsOptional()
  @IsBoolean()
  readonly forceConformity?: boolean | null;
}
