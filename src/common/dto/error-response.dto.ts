import { ApiProperty } from '@nestjs/swagger';

/**
 * The body Nest's built-in exception filter returns. Declared as a DTO so the
 * error responses are documented in the OpenAPI spec alongside the happy path.
 */
export class ErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({
    description: 'A single message, or one entry per failed validation rule.',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Greeting 42 not found',
  })
  message: string | string[];

  @ApiProperty({ example: 'Not Found' })
  error: string;
}
