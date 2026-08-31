import { ApiProperty } from '@nestjs/swagger';

/** A greeting held by the API. */
export class GreetingDto {
  @ApiProperty({ description: 'Unique identifier.', example: 1 })
  id: number;

  @ApiProperty({ description: 'The greeting text.', example: 'Hello from Laravel Cloud 👋' })
  message: string;

  @ApiProperty({ description: 'ISO 639-1 language code.', example: 'en' })
  language: string;

  @ApiProperty({
    description: 'Creation time (UTC, ISO 8601).',
    format: 'date-time',
    example: '2026-01-01T12:00:00.000Z',
  })
  createdAt: string;
}
