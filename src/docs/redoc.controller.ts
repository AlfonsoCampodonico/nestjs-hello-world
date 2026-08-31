import { Controller, Get, Header } from '@nestjs/common';
import { ApiExcludeEndpoint } from '@nestjs/swagger';

/**
 * ReDoc, as an alternative rendering of the same spec Swagger UI shows at
 * /docs. The page is a string rather than a file under `public/` so that it
 * cannot go missing from `dist/` — no asset-copy step to configure or forget.
 *
 * Note the bundle comes from a CDN at view time. Where outbound requests from
 * the browser are blocked, use /docs, which @nestjs/swagger serves itself.
 */
const REDOC_PAGE = `<!doctype html>
<html>
  <head>
    <title>Hello from Laravel Cloud — API</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { margin: 0; padding: 0; }
    </style>
  </head>
  <body>
    <redoc spec-url="/openapi.json"></redoc>
    <script src="https://cdn.redoc.ly/redoc/latest/bundles/redoc.standalone.js"></script>
  </body>
</html>
`;

@Controller()
export class RedocController {
  @Get('redoc')
  @ApiExcludeEndpoint()
  @Header('Content-Type', 'text/html; charset=utf-8')
  redoc(): string {
    return REDOC_PAGE;
  }
}
