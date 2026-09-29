import db from './db';
import { getISTDateString } from './utils';

export async function createAuditLog(params: {
  actorId: number;
  action: string;
  entityType: string;
  entityId: string;
  transactionId?: string;
  imei?: string;
  beforeJson?: object | null;
  afterJson?: object | null;
  reason?: string;
  ipAddress?: string;
}): Promise<void> {
  const now = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, transaction_id, imei, before_json, after_json, reason, ip_address, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      params.actorId,
      params.action,
      params.entityType,
      params.entityId,
      params.transactionId || null,
      params.imei || null,
      params.beforeJson ? JSON.stringify(params.beforeJson) : null,
      params.afterJson ? JSON.stringify(params.afterJson) : null,
      params.reason || null,
      params.ipAddress || null,
      now,
    ],
  });
}
