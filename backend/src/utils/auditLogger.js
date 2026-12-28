import AuditLog from '../models/AuditLog.js';

/**
 * Log an audit event. Fire-and-forget — never blocks the response.
 */
export function logAudit({ action, entity, entityId, entityName, user, changes, metadata, ipAddress }) {
  AuditLog.create({
    action,
    entity,
    entityId,
    entityName: entityName || '',
    userId: user.userId,
    userName: user.name,
    userRole: user.role,
    changes: changes || {},
    metadata: metadata || {},
    ipAddress: ipAddress || '',
  }).catch(err => console.error('Audit log error:', err.message));
}
