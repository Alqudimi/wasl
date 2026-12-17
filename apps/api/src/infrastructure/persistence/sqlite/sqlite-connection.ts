import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';

/**
 * غلاف رقيق حول better-sqlite3 — النقطة الوحيدة التي تعرف بوجود مكتبة SQLite.
 * ملف واحد قابل للنسخ الاحتياطي بالنقل، وهو خيار مناسب لبيئة تشغيل محدودة الموارد.
 */
export class SqliteConnection {
  private readonly database: Database.Database;

  constructor(dbPath: string) {
    mkdirSync(dirname(dbPath), { recursive: true });
    this.database = new Database(dbPath);
    this.database.pragma('journal_mode = WAL');
    this.database.pragma('foreign_keys = ON');
  }

  prepare(sql: string): Database.Statement {
    return this.database.prepare(sql);
  }

  exec(sql: string): void {
    this.database.exec(sql);
  }

  close(): void {
    this.database.close();
  }
}
