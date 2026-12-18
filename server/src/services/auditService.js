import AuditEvent from '../models/AuditEvent.js';

export async function recordAudit({
  actor,
  action,
  entityType,
  entityId,
  details = {}
}) {
  return AuditEvent.create({
    actor,
    action,
    entityType,
    entityId,
    details
  });
}
