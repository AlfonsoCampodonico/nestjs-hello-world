import { ApiProperty } from '@nestjs/swagger';

/** Root welcome response. */
export class WelcomeDto {
  @ApiProperty({ example: 'Hello from Laravel Cloud 👋' })
  message: string;

  @ApiProperty({ example: 'nestjs-hello-world' })
  service: string;

  @ApiProperty({ example: '1.0.0' })
  version: string;

  @ApiProperty({ description: 'Path to the interactive API docs.', example: '/docs' })
  docs: string;
}
