const AuditLog = require('../models/AuditLog');

const auditLogger = async (req, res, next) => {
  const start = Date.now();
  res.on('finish', async () => {
    try {
      await AuditLog.create({
        user: req.user?.id || null,
        action: `${req.method} ${req.originalUrl}`,
        statusCode: res.statusCode,
        ipAddress: req.ip,
        durationMs: Date.now() - start,
        metadata: { body: req.body, query: req.query, params: req.params }
      });
    } catch (error) {
      console.error('Audit log failed:', error.message);
    }
  });
  next();
};

module.exports = auditLogger;
