import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

import { APP_NAME, APP_VERSION } from '../version.js';
import { HealthDto } from './dto/health.dto.js';
import { WelcomeDto } from './dto/welcome.dto.js';

@ApiTags('system')
@Controller()
export class SystemController {
  @Get()
  @ApiOperation({ summary: 'Welcome message' })
  @ApiOkResponse({ type: WelcomeDto })
  welcome(): WelcomeDto {
    return {
      message: 'Hello from Laravel Cloud 👋',
      service: APP_NAME,
      version: APP_VERSION,
      docs: '/docs',
    };
  }

  /** Liveness probe used by the platform and load balancers. */
  @Get('health')
  @ApiOperation({ summary: 'Health check' })
  @ApiOkResponse({ type: HealthDto })
  health(): HealthDto {
    return { status: 'ok', version: APP_VERSION };
  }
}
