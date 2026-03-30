import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Matches, MaxLength, Min } from 'class-validator';

export class DeviceSensorAggregateQueryDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d+[mhd]$/, {
    message: 'interval must be in the format <number><unit>, for example 1m, 1h, 1d',
  })
  interval: string = '1m';

  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  from?: number;

  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  to?: number;
}

export class DeviceSensorAggregateIdParamDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  deviceId!: string;

  @IsString()
  @IsNotEmpty()
  sensor!: string;
}
