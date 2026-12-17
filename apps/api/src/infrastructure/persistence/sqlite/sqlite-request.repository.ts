import type { DonationRequest } from '@wasl/shared';
import type { Clock } from '../../../application/ports';
import type { DonationRequestRepository, RequestFilter } from '../../../domain/repositories';
import type { SqliteConnection } from './sqlite-connection';

interface RequestRow {
  id: string;
  hospital_name: string;
  city_id: string;
  blood_type: string;
  units_needed: number;
  urgency: string;
  due_date: string | null;
  patient_context: string | null;
  contact_name: string;
  contact_phone: string;
  submitted_by: string;
  status: string;
  pledged_units: number;
  created_at: string;
  reviewed_at: string | null;
  rejection_reason: string | null;
}

function rowToRequest(row: RequestRow): DonationRequest {
  return {
    id: row.id,
    hospitalName: row.hospital_name,
    cityId: row.city_id,
    bloodType: row.blood_type as DonationRequest['bloodType'],
    unitsNeeded: row.units_needed,
    urgency: row.urgency as DonationRequest['urgency'],
    dueDate: row.due_date ?? undefined,
    patientContext: row.patient_context ?? undefined,
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    submittedBy: row.submitted_by as DonationRequest['submittedBy'],
    status: row.status as DonationRequest['status'],
    pledgedUnits: row.pledged_units,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at,
    rejectionReason: row.rejection_reason,
  };
}

/**
 * مستودع الطلبات المتزامن مع SQLite — better-sqlite3 متزامن عمدًا
 * (سريع بلا طبقات وعود، وملف واحد قابل للنسخ الاحتياطي بالنقل)،
 * ولهذا معفى هذا الملف من قاعدة require-await في إعداد ESLint (وثيقة في ARCHITECTURE.md).
 */
export class SqliteDonationRequestRepository implements DonationRequestRepository {
  private readonly stmtInsert;
  private readonly stmtSelectById;
  private readonly stmtSelectAll;
  private readonly stmtStatusCounts;

  constructor(connection: SqliteConnection) {
    this.stmtInsert = connection.prepare(
      `INSERT INTO donation_requests
         (id, hospital_name, city_id, blood_type, units_needed, urgency, due_date, patient_context,
          contact_name, contact_phone, submitted_by, status, pledged_units, created_at, reviewed_at, rejection_reason)
       VALUES (@id, @hospital_name, @city_id, @blood_type, @units_needed, @urgency, @due_date, @patient_context,
          @contact_name, @contact_phone, @submitted_by, @status, @pledged_units, @created_at, @reviewed_at, @rejection_reason)`,
    );
    this.stmtSelectById = connection.prepare('SELECT * FROM donation_requests WHERE id = ?');
    this.stmtSelectAll = connection.prepare(
      `SELECT * FROM donation_requests
       WHERE (@status IS NULL OR status = @status)
         AND (@city_id IS NULL OR city_id = @city_id)
         AND (@blood_type IS NULL OR blood_type = @blood_type)
         AND (@urgency IS NULL OR urgency = @urgency)
       ORDER BY created_at DESC`,
    );
    this.stmtStatusCounts = connection.prepare(
      'SELECT status, COUNT(*) AS total FROM donation_requests GROUP BY status',
    );
  }

  save(request: DonationRequest): void {
    this.stmtInsert.run({
      id: request.id,
      hospital_name: request.hospitalName,
      city_id: request.cityId,
      blood_type: request.bloodType,
      units_needed: request.unitsNeeded,
      urgency: request.urgency,
      due_date: request.dueDate ?? null,
      patient_context: request.patientContext ?? null,
      contact_name: request.contactName,
      contact_phone: request.contactPhone,
      submitted_by: request.submittedBy,
      status: request.status,
      pledged_units: request.pledgedUnits,
      created_at: request.createdAt,
      reviewed_at: request.reviewedAt,
      rejection_reason: request.rejectionReason,
    });
  }

  findById(id: string): DonationRequest | null {
    const row = this.stmtSelectById.get(id) as RequestRow | undefined;
    return row ? rowToRequest(row) : null;
  }

  list(filter: RequestFilter): DonationRequest[] {
    const rows = this.stmtSelectAll.all({
      status: filter.status ?? null,
      city_id: filter.cityId ?? null,
      blood_type: filter.bloodType ?? null,
      urgency: filter.urgency ?? null,
    }) as RequestRow[];
    return rows.map(rowToRequest);
  }

  findRecentDuplicate(params: {
    hospitalName: string;
    contactPhone: string;
    bloodType: DonationRequest['bloodType'];
    windowDays: number;
    clock: Clock;
  }): DonationRequest | null {
    const todayIso = params.clock.todayIso();
    const cutoff = new Date(`${todayIso}T00:00:00Z`).getTime() - params.windowDays * 86_400_000;
    const cutoffIso = new Date(cutoff).toISOString().slice(0, 10);
    const rows = this.stmtSelectAll.all({
      status: null,
      city_id: null,
      blood_type: params.bloodType,
      urgency: null,
    }) as RequestRow[];
    const duplicate = rows.find(
      (row) =>
        row.hospital_name.trim() === params.hospitalName.trim() &&
        row.contact_phone === params.contactPhone &&
        row.created_at >= cutoffIso,
    );
    return duplicate ? rowToRequest(duplicate) : null;
  }

  statusCounts(): Record<DonationRequest['status'], number> {
    const counts: Record<DonationRequest['status'], number> = {
      pending: 0,
      approved: 0,
      rejected: 0,
      fulfilled: 0,
    };
    for (const row of this.stmtStatusCounts.all() as Array<{ status: string; total: number }>) {
      counts[row.status as DonationRequest['status']] = row.total;
    }
    return counts;
  }
}
