# Hello from Laravel Cloud

A small but complete [NestJS](https://nestjs.com/) service that says **hello from
Laravel Cloud** and serves the **OpenAPI** documentation NestJS generates from its
DTO classes.

- **NestJS** 12 — ESM-only, on the Express platform
- **Node** 22 LTS (anything ≥ 20.11 works)
- **TypeScript** 6
- **Vitest** for unit and e2e tests, **oxlint** for linting

## Endpoints

| Method | Path                       | Description                                   |
| ------ | -------------------------- | --------------------------------------------- |
| GET    | `/`                        | Welcome message ("Hello from Laravel Cloud")  |
| GET    | `/health`                  | Health check (used by the platform probe)     |
| GET    | `/api/v1/greetings`        | List all greetings (seeded)                   |
| POST   | `/api/v1/greetings`        | Create a greeting                             |
| GET    | `/api/v1/greetings/{id}`   | Get a greeting by id (404 if missing)         |
| GET    | `/docs`                    | Swagger UI (interactive OpenAPI docs)         |
| GET    | `/redoc`                   | ReDoc (alternative docs)                      |
| GET    | `/openapi.json`            | Raw OpenAPI schema                            |

The request and response shapes are the DTO classes under `src/`, decorated with
`@nestjs/swagger` and `class-validator`. The same decorators drive validation at
runtime and the schema at `/openapi.json`, so the two cannot drift apart.

```bash
curl localhost:3000/
# {"message":"Hello from Laravel Cloud 👋","service":"nestjs-hello-world","version":"1.0.0","docs":"/docs"}

curl -X POST localhost:3000/api/v1/greetings \
  -H 'Content-Type: application/json' \
  -d '{"message":"Bonjour depuis Laravel Cloud","language":"fr"}'
# {"id":2,"message":"Bonjour depuis Laravel Cloud","language":"fr","createdAt":"..."}

curl localhost:3000/api/v1/greetings/42
# {"message":"Greeting 42 not found","error":"Not Found","statusCode":404}

curl -X POST localhost:3000/api/v1/greetings \
  -H 'Content-Type: application/json' -d '{"message":"","shout":true}'
# {"message":["property shout should not exist","message should not be empty"],...}
```

## Project structure

```
src/
├── main.ts                      bootstrap: validation pipe, Swagger, listen()
├── app.module.ts                wires the controllers and the greetings module
├── openapi.ts                   builds the OpenAPI document (shared with the e2e suite)
├── validation.ts                the global ValidationPipe (shared with the e2e suite)
├── version.ts                   name + version reported by /, /health and the spec
├── system/
│   ├── system.controller.ts     /, /health
│   └── dto/                     WelcomeDto, HealthDto
├── greetings/
│   ├── greetings.controller.ts  HTTP adapter — parses, delegates, maps 404
│   ├── greetings.service.ts     the in-memory store, no HTTP concerns
│   └── dto/                     GreetingDto, CreateGreetingDto (validation + schema)
├── common/dto/                  ErrorResponseDto — documents Nest's error body
└── docs/redoc.controller.ts     the ReDoc page
test/
├── app.e2e-spec.ts              asserts the JSON contract end to end
└── openapi.e2e-spec.ts          asserts the generated spec stays complete
```

`GreetingsService` returns `undefined` for a missing greeting rather than throwing
`NotFoundException`; the controller decides that means 404. The store therefore
imports nothing from `@nestjs/common` beyond `@Injectable`, and its tests need no
Nest context. Swap the `Map` for a real database and nothing above it changes.

## Run locally

```bash
npm install
npm run start:dev              # watch mode on :3000
open http://localhost:3000/docs
```

```bash
npm test                       # unit tests (vitest)
npm run test:e2e               # end-to-end tests (vitest + supertest)
npm run lint                   # oxlint
npm run format:check           # prettier
```

## Deploying

Build and start commands:

```bash
# build
npm ci && npm run build

# start
node dist/main.js
```

`Procfile` declares the same start command for platforms that read one. The output
path is fixed, so nothing needs a version glob.

Two details in `src/main.ts` matter for hosted environments:

- **`process.env.PORT`** — the app listens on the port the platform injects,
  falling back to 3000 locally.
- **No host argument.** The reflex is `app.listen(port, '0.0.0.0')`, and that is
  the one binding that breaks here: the platform health probe reaches the
  container over IPv6 while the in-pod proxy uses the IPv4 loopback, so the app
  has to answer on both families, and `0.0.0.0` is IPv4-only. Given no host, Node
  binds `::` dual-stack and serves both. (Passing `'::'` explicitly works too —
  Node leaves `IPV6_V6ONLY` off, unlike Python, where `--host ::` is IPv6-only.
  Omitting the host is simply the shortest way to get there.)

`npm ci` installs devDependencies, which the build needs — `@nestjs/cli` compiles
the TypeScript. Only `dist/` and the runtime dependencies are needed to serve.

The ReDoc page at `/redoc` fetches its JavaScript bundle from a CDN at view time.
Where outbound requests from the browser are blocked, use `/docs`, which
`@nestjs/swagger` serves itself.

## Notes on NestJS 12

Three things that break NestJS 11 habits:

- **NestJS 12 is ESM-only.** `package.json` sets `"type": "module"`, `tsconfig`
  uses `"module": "nodenext"`, and every relative import carries a `.js`
  extension — `import { AppModule } from './app.module.js'` — even though the
  file on disk is `.ts`. That is how Node resolves the compiled output.
- **Jest is out, Vitest is in.** Jest cannot load NestJS 12's ESM without Node
  24.9+ (or the experimental VM modules flag), so `nest new` now generates Vitest
  configs. Decorator metadata still works: dependency injection and
  `class-validator` are exercised by the e2e suite.
- **TypeScript 6 no longer auto-includes `@types` packages.** Without an explicit
  `"types": ["node"]` the build fails on `Cannot find name 'process'`. `baseUrl`
  is deprecated, and `tsconfig.build.json` needs an explicit `rootDir`.
