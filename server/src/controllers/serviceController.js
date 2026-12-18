import Service from '../models/Service.js';
import { recordAudit } from '../services/auditService.js';

export async function getServices(req, res, next) {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json({ success: true, count: services.length, services });
  } catch (error) {
    next(error);
  }
}

export async function createService(req, res, next) {
  try {
    const { name, description, repository, environment, criticality } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: 'Service name is required' });
    }

    const service = await Service.create({
      name: name.trim(),
      description,
      repository,
      environment,
      criticality,
      owner: req.user.name
    });

    await recordAudit({
      actor: req.user._id,
      action: 'SERVICE_CREATED',
      entityType: 'Service',
      entityId: service._id,
      details: { name: service.name }
    });

    res.status(201).json({ success: true, service });
  } catch (error) {
    next(error);
  }
}

export async function updateService(req, res, next) {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    const isPrivileged = ['Reviewer', 'Admin'].includes(req.user.role);
    const isOwner = service.owner === req.user.name;

    if (!isPrivileged && !isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You cannot update this service'
      });
    }

    const allowedFields = [
      'name',
      'description',
      'repository',
      'environment',
      'criticality',
      'status'
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        service[field] = req.body[field];
      }
    }

    await service.save();

    await recordAudit({
      actor: req.user._id,
      action: 'SERVICE_UPDATED',
      entityType: 'Service',
      entityId: service._id,
      details: { name: service.name }
    });

    res.json({ success: true, service });
  } catch (error) {
    next(error);
  }
}