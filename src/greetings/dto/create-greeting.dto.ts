import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, Length, MaxLength } from 'class-validator';

/** Payload for creating a greeting. The decorators drive both validation and the schema. */
export class CreateGreetingDto {
  @ApiProperty({
    description: 'The greeting text.',
    minLength: 1,
    maxLength: 280,
    example: 'Bonjour depuis Laravel Cloud',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(280)
  message: string;

  @ApiPropertyOptional({
    description: 'ISO 639-1 language code.',
    minLength: 2,
    maxLength: 5,
    default: 'en',
    example: 'fr',
  })
  @IsOptional()
  @IsString()
  @Length(2, 5)
  language?: string;
}
