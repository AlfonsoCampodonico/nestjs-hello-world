import { APP_NAME, APP_VERSION } from '../version.js';
import { SystemController } from './system.controller.js';

describe('SystemController', () => {
  const controller = new SystemController();

  it('welcomes and points at the docs', () => {
    expect(controller.welcome()).toEqual({
      message: 'Hello from Laravel Cloud 👋',
      service: APP_NAME,
      version: APP_VERSION,
      docs: '/docs',
    });
  });

  it('reports healthy', () => {
    expect(controller.health()).toEqual({ status: 'ok', version: APP_VERSION });
  });
});
