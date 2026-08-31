import { Module } from '@nestjs/common';

import { RedocController } from './docs/redoc.controller.js';
import { GreetingsModule } from './greetings/greetings.module.js';
import { SystemController } from './system/system.controller.js';

@Module({
  imports: [GreetingsModule],
  controllers: [SystemController, RedocController],
})
export class AppModule {}
