import type { SqliteConnection } from './sqlite-connection';

/**
 * مخطط قاعدة البيانات — idempotent بحيث يُنشئ الجداول مرة واحدة فقط.
 * القاعدة تحفظ طلبات التبرع وتعهدات المتبرعين فقط؛ الكتالوجات المرجعية
 * (المدن والفصائل والقواعد الطبية) بيانات منقّحة بالشيفرة خارج القاعدة عمدًا.
 */
const DDL = `
CREATE TABLE IF NOT EXISTS donation_requests (
  id TEXT PRIMARY KEY,
  hospital_name TEXT NOT NULL,
  city_id TEXT NOT NULL,
  blood_type TEXT NOT NULL CHECK (blood_type IN ('O-','O+','A-','A+','B-','B+','AB-','AB+')),
  units_needed INTEGER NOT NULL CHECK (units_needed >= 1 AND units_needed <= 10),
  urgency TEXT NOT NULL CHECK (urgency IN ('critical','high','normal')),
  due_date TEXT,
  patient_context TEXT,
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  submitted_by TEXT NOT NULL CHECK (submitted_by IN ('hospital','blood_bank','family')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','fulfilled')),
  pledged_units INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  reviewed_at TEXT,
  rejection_reason TEXT
);
CREATE INDEX IF NOT EXISTS idx_requests_status ON donation_requests (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_city ON donation_requests (city_id, status);
CREATE INDEX IF NOT EXISTS idx_requests_blood ON donation_requests (blood_type, status);

CREATE TABLE IF NOT EXISTS pledges (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES donation_requests(id) ON DELETE CASCADE,
  donor_name TEXT NOT NULL,
  donor_phone TEXT NOT NULL,
  donor_blood_type TEXT NOT NULL CHECK (donor_blood_type IN ('O-','O+','A-','A+','B-','B+','AB-','AB+')),
  units INTEGER NOT NULL CHECK (units >= 1 AND units <= 2),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pledges_request ON pledges (request_id, created_at DESC);
`;

export function ensureSchema(connection: SqliteConnection): void {
  connection.exec(DDL);
}
