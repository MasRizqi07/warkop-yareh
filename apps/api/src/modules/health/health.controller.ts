import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { RawDatabaseService } from '../../infrastructure/database/raw-database.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { RELEASE_SHA } from '../../release';

const releaseSha =
  [
    RELEASE_SHA,
    process.env.RELEASE_SHA,
    process.env.RAILWAY_GIT_COMMIT_SHA,
  ].find((sha) => sha && /^[0-9a-f]{40}$/i.test(sha)) ?? 'local';

@ApiTags('health')
@Public()
@Controller(['api/v1/health', 'health'])
export class HealthController {
  constructor(
    private readonly database: RawDatabaseService,
    private readonly redis: RedisService,
  ) {}

  @Get('live')
  @ApiOperation({ summary: 'Process liveness probe' })
  getLiveness() {
    return {
      data: {
        status: 'ok',
        releaseSha,
        timestamp: new Date().toISOString(),
      },
    };
  }

  @Get()
  @ApiOperation({ summary: 'Database and Redis readiness probe' })
  async getReadiness() {
    try {
      const [, redisStatus] = await Promise.all([
        this.database.$queryRaw`SELECT 1`,
        this.redis.ping(),
      ]);
      if (!redisStatus.startsWith('PONG')) {
        throw new ServiceUnavailableException(
          'Service dependencies are unavailable',
        );
      }
      return {
        data: {
          status: 'ready',
          releaseSha,
          services: {
            database: 'up',
            redis: 'up',
          },
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error: unknown) {
      throw new ServiceUnavailableException(
        'Service dependencies are unavailable',
        {
          cause: error,
        },
      );
    }
  }
}
