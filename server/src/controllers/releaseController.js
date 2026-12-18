import Release from '../models/Release.js';
import Service from '../models/Service.js';
import { calculateRisk } from '../services/riskService.js';
import { recordAudit } from '../services/auditService.js';

export async function getReleases(req, res, next) {
  try {
    const releases = await Release.find()
      .populate('service', 'name criticality')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: releases.length, releases });
  } catch (error) {
    next(error);
  }
}

export async function createRelease(req, res, next) {
  try {
    const { title, version, description, service, environment, rollbackPlan } = req.body;

    if (!title || !version || !service) {
      return res.status(400).json({
        success: false,
        message: 'Title, version and service are required'
      });
    }

    const serviceRecord = await Service.findById(service);

    if (!serviceRecord) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    const releaseData = {
      title,
      version,
      description,
      service,
      environment: environment || 'Staging',
      rollbackPlan: rollbackPlan || '',
      createdBy: req.user._id
    };

    const risk = calculateRisk(releaseData, serviceRecord);

    const release = await Release.create({
      ...releaseData,
      riskScore: risk.score,
      riskLevel: risk.level,
      riskFactors: risk.factors
    });

    await recordAudit({
      actor: req.user._id,
      action: 'RELEASE_CREATED',
      entityType: 'Release',
      entityId: release._id,
      details: { title, version, riskScore: risk.score }
    });

    res.status(201).json({ success: true, release });
  } catch (error) {
    next(error);
  }
}

export async function updateChecklist(req, res, next) {
  try {
    const release = await Release.findById(req.params.id);

    if (!release) {
      return res.status(404).json({ success: false, message: 'Release not found' });
    }

    const isPrivileged = ['Reviewer', 'Admin'].includes(req.user.role);

if (!isPrivileged && release.createdBy.toString() !== req.user._id.toString()) {
  return res.status(403).json({
    success: false,
    message: 'You cannot modify this release'
  });
}

    if (release.status !== 'Draft') {
      return res.status(400).json({
        success: false,
        message: 'Checklist can only be changed while release is Draft'
      });
    }

    const allowed = [
      'automatedTestsPassed',
      'codeReviewed',
      'databaseMigrationReviewed',
      'rollbackPlanReady',
      'monitoringVerified',
      'dependenciesChecked'
    ];

    for (const key of allowed) {
      if (typeof req.body[key] === 'boolean') {
        release.checklist[key] = req.body[key];
      }
    }

    const service = await Service.findById(release.service);
    const risk = calculateRisk(release, service);

    release.riskScore = risk.score;
    release.riskLevel = risk.level;
    release.riskFactors = risk.factors;

    await release.save();

    await recordAudit({
      actor: req.user._id,
      action: 'RELEASE_CHECKLIST_UPDATED',
      entityType: 'Release',
      entityId: release._id,
      details: { checklist: release.checklist, riskScore: risk.score }
    });

    res.json({ success: true, release });
  } catch (error) {
    next(error);
  }
}

export async function transitionRelease(req, res, next) {
  try {
    const { action, reason } = req.body;
    const release = await Release.findById(req.params.id);

    if (!release) {
      return res.status(404).json({ success: false, message: 'Release not found' });
    }
    const isPrivileged = ['Reviewer', 'Admin'].includes(req.user.role);

if (action === 'submit' &&
    release.createdBy.toString() !== req.user._id.toString()) {
  return res.status(403).json({
    success: false,
    message: 'Only the release creator can submit this release'
  });
}

    const reviewer = ['Reviewer', 'Admin'].includes(req.user.role);

    const transitions = {
      submit: { from: ['Draft'], to: 'Submitted' },
      review: { from: ['Submitted'], to: 'InReview', reviewer: true },
      approve: { from: ['InReview'], to: 'Approved', reviewer: true },
      reject: { from: ['InReview'], to: 'Rejected', reviewer: true },
      deploy: { from: ['Approved'], to: 'Deployed', reviewer: true },
      rollback: { from: ['Deployed'], to: 'RolledBack', reviewer: true }
    };

    const transition = transitions[action];

    if (!transition || !transition.from.includes(release.status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid release transition'
      });
    }

    if (transition.reviewer && !reviewer) {
      return res.status(403).json({
        success: false,
        message: 'Reviewer or Admin role required'
      });
    }

    if (action === 'submit') {
      const allComplete = Object.values(release.checklist.toObject()).every(Boolean);

      if (!allComplete) {
        return res.status(400).json({
          success: false,
          message: 'Complete all readiness checklist items before submitting'
        });
      }

      if (!release.rollbackPlan.trim()) {
        return res.status(400).json({
          success: false,
          message: 'A rollback plan is required before submitting'
        });
      }
    }

    if (action === 'reject' && !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'A rejection reason is required'
      });
    }

    release.status = transition.to;

    if (['approve', 'reject', 'deploy', 'rollback'].includes(action)) {
      release.reviewedBy = req.user._id;
    }

    if (action === 'deploy') {
      release.deployedAt = new Date();
    }

    await release.save();

    await recordAudit({
      actor: req.user._id,
      action: `RELEASE_${action.toUpperCase()}`,
      entityType: 'Release',
      entityId: release._id,
      details: { from: transition.from[0], to: transition.to, reason }
    });

    res.json({ success: true, release });
  } catch (error) {
    next(error);
  }
}

export async function getReleaseById(req, res, next) {
  try {
    const release = await Release.findById(req.params.id)
      .populate('service')
      .populate('createdBy', 'name email')
      .populate('reviewedBy', 'name email');

    if (!release) {
      return res.status(404).json({ success: false, message: 'Release not found' });
    }

    res.json({ success: true, release });
  } catch (error) {
    next(error);
  }
}
