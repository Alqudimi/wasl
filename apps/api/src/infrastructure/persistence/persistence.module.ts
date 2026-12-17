import { Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import { provideConfig } from '../../config/config.provider';
import type { AppConfig } from '../../config/config.provider';
import { APP_CONFIG, PLEDGE_REPOSITORY, REQUEST_REPOSITORY } from '../../application/tokens';
import { InMemoryDonationRequestRepository, InMemoryPledgeRepository } from './memory/memory.repositories';
import { SqliteConnection } from './sqlite/sqlite-connection';
import { SqliteDonationRequestRepository } from './sqlite/sqlite-request.repository';
import { SqlitePledgeRepository } from './sqlite/sqlite-pledge.repository';
import { ensureSchema } from './sqlite/sqlite-schema';

/** رمز اتصال SQLite — لا يُستخدم خارج هذه الوحدة. */
export const SQLITE_CONNECTION = Symbol('SQLITE_CONNECTION');

/**
 * جذر التركيب للثبات (Persistence) — يختار المحرك من الإعدادات:
 * SQLite في الإنتاج والذاكرة في الاختبارات، دون تغيير سطر واحد في منطق الأعمال.
 */
@Module({
  providers: [
    {
      provide: APP_CONFIG,
      useFactory: provideConfig,
    },
    {
      provide: SQLITE_CONNECTION,
      useFactory: (config: AppConfig): SqliteConnection | null => {
        if (config.PERSISTENCE !== 'sqlite') {
          return null;
        }
        const connection = new SqliteConnection(config.DB_PATH);
        ensureSchema(connection);
        return connection;
      },
      inject: [APP_CONFIG],
    },
    {
      provide: REQUEST_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection ? new SqliteDonationRequestRepository(connection) : new InMemoryDonationRequestRepository(),
      inject: [SQLITE_CONNECTION],
    },
    {
      provide: PLEDGE_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection ? new SqlitePledgeRepository(connection) : new InMemoryPledgeRepository(),
      inject: [SQLITE_CONNECTION],
    },
  ],
  exports: [APP_CONFIG, REQUEST_REPOSITORY, PLEDGE_REPOSITORY],
})
export class PersistenceModule implements OnModuleDestroy {
  constructor(
    @Inject(SQLITE_CONNECTION)
    private readonly connection: SqliteConnection | null,
  ) {}

  onModuleDestroy(): void {
    this.connection?.close();
  }
}
