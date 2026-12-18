import AuditEvent from '../models/AuditEvent.js';

export async function getAuditEvents(req, res, next) {
  try {
    const events = await AuditEvent.find()
      .populate('actor', 'name email role')
      .sort({ timestamp: -1 })
      .limit(100);

    res.json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    next(error);
  }
}
