import { ApiProperty } from '@nestjs/swagger';

/** Health-check response. */
export class HealthDto {
  @ApiProperty({ example: 'ok' })
  status: string;

  @ApiProperty({ example: '1.0.0' })
  version: string;
}
