import { Router } from 'express';
import { db } from '../data/database';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import type { ResourceType } from '../../../shared/types';

const router = Router();

router.get('/', (req, res) => {
  const { type, status } = req.query;
  const filters: { type?: ResourceType; status?: string } = {};
  
  if (type && typeof type === 'string') {
    filters.type = type as ResourceType;
  }
  if (status && typeof status === 'string') {
    filters.status = status;
  }

  const resources = db.resources.findAll(filters);
  res.json({
    success: true,
    data: resources,
  });
});

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const resource = db.resources.findById(id);

  if (!resource) {
    return res.status(404).json({
      success: false,
      error: '资源不存在',
    });
  }

  res.json({
    success: true,
    data: resource,
  });
});

router.post('/', authenticate, requireAdmin, (req: AuthRequest, res) => {
  const data = req.body;
  
  if (!data.name || !data.type || data.dailyPrice === undefined || data.monthlyPrice === undefined) {
    return res.status(400).json({
      success: false,
      error: '缺少必要字段',
    });
  }

  const resource = db.resources.create({
    name: data.name,
    type: data.type,
    description: data.description || '',
    capacity: data.capacity,
    dailyPrice: data.dailyPrice,
    monthlyPrice: data.monthlyPrice,
    minBookingHours: data.minBookingHours || 1,
    amenities: data.amenities || [],
    images: data.images || [],
    status: data.status || 'available',
    location: data.location || '',
    floor: data.floor,
    area: data.area,
  });

  res.status(201).json({
    success: true,
    data: resource,
  });
});

router.put('/:id', authenticate, requireAdmin, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const data = req.body;

  const resource = db.resources.update(id, data);

  if (!resource) {
    return res.status(404).json({
      success: false,
      error: '资源不存在',
    });
  }

  res.json({
    success: true,
    data: resource,
  });
});

router.delete('/:id', authenticate, requireAdmin, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const success = db.resources.delete(id);

  if (!success) {
    return res.status(404).json({
      success: false,
      error: '资源不存在',
    });
  }

  res.json({
    success: true,
    message: '资源已删除',
  });
});

export default router;
