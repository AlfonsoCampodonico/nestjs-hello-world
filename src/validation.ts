import { ValidationPipe } from '@nestjs/common';

/**
 * The global validation pipe. Shared by the bootstrap and the e2e suite so the
 * tests exercise the same rules production runs under.
 *
 * `forbidNonWhitelisted` turns an unknown field into a 400 rather than quietly
 * dropping it — a typo in a client's payload should be loud.
 */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  });
}
