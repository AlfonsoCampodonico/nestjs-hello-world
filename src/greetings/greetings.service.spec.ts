import { DEFAULT_LANGUAGE, GreetingsService } from './greetings.service.js';

describe('GreetingsService', () => {
  let service: GreetingsService;

  beforeEach(() => {
    service = new GreetingsService();
  });

  it('seeds one greeting so the API is never empty on a cold start', () => {
    const greetings = service.findAll();

    expect(greetings).toHaveLength(1);
    expect(greetings[0]).toMatchObject({
      id: 1,
      message: 'Hello from Laravel Cloud 👋',
      language: 'en',
    });
  });

  it('assigns incrementing ids', () => {
    const first = service.create({ message: 'Hola' });
    const second = service.create({ message: 'Ciao' });

    expect(first.id).toBe(2);
    expect(second.id).toBe(3);
    expect(service.findAll()).toHaveLength(3);
  });

  it('defaults the language when the payload omits it', () => {
    expect(service.create({ message: 'Hola' }).language).toBe(DEFAULT_LANGUAGE);
  });

  it('keeps the language when the payload sets it', () => {
    expect(service.create({ message: 'Hola', language: 'es' }).language).toBe('es');
  });

  it('stamps createdAt with a parseable ISO 8601 timestamp', () => {
    const { createdAt } = service.create({ message: 'Hola' });

    expect(createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
    expect(Number.isNaN(Date.parse(createdAt))).toBe(false);
  });

  it('finds a greeting by id', () => {
    const created = service.create({ message: 'Hola' });

    expect(service.findOne(created.id)).toEqual(created);
  });

  it('returns undefined for an unknown id rather than throwing', () => {
    expect(service.findOne(999)).toBeUndefined();
  });
});
