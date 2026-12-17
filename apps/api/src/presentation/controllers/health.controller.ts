import { Controller, Get } from '@nestjs/common';
import { API_PREFIX, APP_NAME_AR, APP_TAGLINE_AR, VERSION, HOMEPAGE_URL } from '@wasl/shared';

/** نبض الخدمة — بلا بادئة v1 ليصل إليه مراقبو التوفر مباشرة. */
@Controller('health')
export class HealthController {
  @Get()
  health(): Record<string, string> {
    return {
      status: 'ok',
      app: APP_NAME_AR,
      version: VERSION,
      repository: HOMEPAGE_URL,
    };
  }

  @Get('v1-info')
  info(): Record<string, string> {
    return { api: API_PREFIX, tagline: APP_TAGLINE_AR };
  }
}
