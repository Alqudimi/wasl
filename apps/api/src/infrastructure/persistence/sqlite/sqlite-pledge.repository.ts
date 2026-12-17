import type { Pledge } from '@wasl/shared';
import type { PledgeRepository } from '../../../domain/repositories';
import type { SqliteConnection } from './sqlite-connection';

interface PledgeRow {
  id: string;
  request_id: string;
  donor_name: string;
  donor_phone: string;
  donor_blood_type: string;
  units: number;
  created_at: string;
}

function rowToPledge(row: PledgeRow): Pledge {
  return {
    id: row.id,
    requestId: row.request_id,
    donorName: row.donor_name,
    donorPhone: row.donor_phone,
    donorBloodType: row.donor_blood_type as Pledge['donorBloodType'],
    units: row.units,
    createdAt: row.created_at,
  };
}

/** مستودع التعهدات المتزامن مع SQLite — نمط مستودع الطلبات نفسه. */
export class SqlitePledgeRepository implements PledgeRepository {
  private readonly stmtInsert;
  private readonly stmtSelectByRequest;
  private readonly stmtCountAll;
  private readonly stmtSumByRequest;

  constructor(connection: SqliteConnection) {
    this.stmtInsert = connection.prepare(
      `INSERT INTO pledges (id, request_id, donor_name, donor_phone, donor_blood_type, units, created_at)
       VALUES (@id, @request_id, @donor_name, @donor_phone, @donor_blood_type, @units, @created_at)`,
    );
    this.stmtSelectByRequest = connection.prepare(
      'SELECT * FROM pledges WHERE request_id = ? ORDER BY created_at DESC',
    );
    this.stmtCountAll = connection.prepare('SELECT COUNT(*) AS total FROM pledges');
    this.stmtSumByRequest = connection.prepare('SELECT COALESCE(SUM(units), 0) AS total FROM pledges WHERE request_id = ?');
  }

  save(pledge: Pledge): void {
    this.stmtInsert.run({
      id: pledge.id,
      request_id: pledge.requestId,
      donor_name: pledge.donorName,
      donor_phone: pledge.donorPhone,
      donor_blood_type: pledge.donorBloodType,
      units: pledge.units,
      created_at: pledge.createdAt,
    });
  }

  listByRequest(requestId: string): Pledge[] {
    return (this.stmtSelectByRequest.all(requestId) as PledgeRow[]).map(rowToPledge);
  }

  countAll(): number {
    return (this.stmtCountAll.get() as { total: number }).total;
  }

  sumUnitsByRequestId(requestId: string): number {
    return (this.stmtSumByRequest.get(requestId) as { total: number }).total;
  }
}
