const { pool } = require('../config/db');

/**
 * Audit Logging Service
 * Appends immutable event records for financial and administrative mutations.
 */
async function logAction({
  actorUserId = null,
  actorEmail = null,
  actorRole = 'system',
  action,
  entity,
  entityId,
  beforeState = null,
  afterState = null,
  ipAddress = null,
  userAgent = null,
  connection = null // optional active transaction connection
}) {
  const queryRunner = connection || pool;
  const sql = `
    INSERT INTO audit_logs 
    (actor_user_id, actor_email, actor_role, action, entity, entity_id, before_state, after_state, ip_address, user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  try {
    await queryRunner.query(sql, [
      actorUserId,
      actorEmail,
      actorRole,
      action,
      entity,
      String(entityId),
      beforeState ? JSON.stringify(beforeState) : null,
      afterState ? JSON.stringify(afterState) : null,
      ipAddress,
      userAgent
    ]);
  } catch (err) {
    // Non-blocking log failure warning
    console.error('[Audit Log Failure]', err.message);
  }
}

module.exports = {
  logAction
};
