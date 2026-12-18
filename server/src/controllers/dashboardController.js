import Release from '../models/Release.js';
import Service from '../models/Service.js';
import AuditEvent from '../models/AuditEvent.js';

export async function getDashboard(req, res, next) {
  try {
    const [
      totalServices,
      totalReleases,
      draftReleases,
      pendingReviews,
      approvedReleases,
      deployedReleases,
      highRiskReleases,
      recentReleases,
      recentActivity
    ] = await Promise.all([
      Service.countDocuments(),
      Release.countDocuments(),
      Release.countDocuments({ status: 'Draft' }),
      Release.countDocuments({ status: { $in: ['Submitted', 'InReview'] } }),
      Release.countDocuments({ status: 'Approved' }),
      Release.countDocuments({ status: 'Deployed' }),
      Release.countDocuments({ riskLevel: { $in: ['High', 'Critical'] } }),
      Release.find()
        .populate('service', 'name')
        .sort({ createdAt: -1 })
        .limit(5),
      AuditEvent.find()
        .populate('actor', 'name')
        .sort({ timestamp: -1 })
        .limit(8)
    ]);

    res.json({
      success: true,
      stats: {
        totalServices,
        totalReleases,
        draftReleases,
        pendingReviews,
        approvedReleases,
        deployedReleases,
        highRiskReleases
      },
      recentReleases,
      recentActivity
    });
  } catch (error) {
    next(error);
  }
}
