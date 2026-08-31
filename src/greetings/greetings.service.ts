import { Injectable } from '@nestjs/common';

import { CreateGreetingDto } from './dto/create-greeting.dto.js';
import { GreetingDto } from './dto/greeting.dto.js';

export const DEFAULT_LANGUAGE = 'en';

/**
 * An in-memory greeting store. State resets on restart — fine for a demo.
 *
 * Deliberately free of HTTP concerns: a missing greeting comes back as
 * `undefined` and the controller decides that means 404. Swap the Map for a
 * real database when you need persistence; nothing above this file changes.
 */
@Injectable()
export class GreetingsService {
  private readonly greetings = new Map<number, GreetingDto>();
  private nextId = 1;

  constructor() {
    // Seed with the greeting this whole app exists to deliver.
    this.create({ message: 'Hello from Laravel Cloud 👋', language: DEFAULT_LANGUAGE });
  }

  create(data: CreateGreetingDto): GreetingDto {
    const greeting: GreetingDto = {
      id: this.nextId++,
      message: data.message,
      language: data.language ?? DEFAULT_LANGUAGE,
      createdAt: new Date().toISOString(),
    };

    this.greetings.set(greeting.id, greeting);

    return greeting;
  }

  findAll(): GreetingDto[] {
    return [...this.greetings.values()];
  }

  findOne(id: number): GreetingDto | undefined {
    return this.greetings.get(id);
  }
}
