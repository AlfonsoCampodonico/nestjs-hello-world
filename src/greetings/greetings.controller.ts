import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { ErrorResponseDto } from '../common/dto/error-response.dto.js';
import { CreateGreetingDto } from './dto/create-greeting.dto.js';
import { GreetingDto } from './dto/greeting.dto.js';
import { GreetingsService } from './greetings.service.js';

@ApiTags('greetings')
@Controller('api/v1/greetings')
export class GreetingsController {
  constructor(private readonly greetings: GreetingsService) {}

  @Get()
  @ApiOperation({ summary: 'List greetings' })
  @ApiOkResponse({ type: [GreetingDto] })
  findAll(): GreetingDto[] {
    return this.greetings.findAll();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a greeting' })
  @ApiCreatedResponse({ type: GreetingDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Validation failed' })
  create(@Body() payload: CreateGreetingDto): GreetingDto {
    return this.greetings.create(payload);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a greeting' })
  @ApiOkResponse({ type: GreetingDto })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Greeting not found' })
  findOne(@Param('id', ParseIntPipe) id: number): GreetingDto {
    const greeting = this.greetings.findOne(id);

    if (!greeting) {
      throw new NotFoundException(`Greeting ${id} not found`);
    }

    return greeting;
  }
}
