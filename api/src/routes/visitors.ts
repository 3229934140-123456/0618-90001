import { Router } from 'express';
import { db } from '../data/database';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, requireAdmin, (_req: AuthRequest, res) => {
  const visitors = db.visitors.findAll();
  res.json({
    success: true,
    data: visitors,
  });
});

router.post('/register', (req, res) => {
  const { name, phone, company, hostId, purpose } = req.body;

  if (!name || !phone || !hostId) {
    return res.status(400).json({
      success: false,
      error: '请填写访客姓名、电话和被访人',
    });
  }

  const host = db.users.findById(hostId);
  if (!host) {
    return res.status(404).json({
      success: false,
      error: '被访人不存在',
    });
  }

  const visitor = db.visitors.create({
    name,
    phone,
    company: company || '',
    hostId,
    hostName: host.name,
    purpose: purpose || '',
    checkInTime: new Date().toISOString(),
    status: 'waiting',
  });

  res.status(201).json({
    success: true,
    data: visitor,
    message: '登记成功，已通知被访人',
  });
});

router.put('/:id/checkin', authenticate, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  
  const visitor = db.visitors.update(id, {
    status: 'checked_in',
  });

  if (!visitor) {
    return res.status(404).json({
      success: false,
      error: '访客记录不存在',
    });
  }

  res.json({
    success: true,
    data: visitor,
    message: '访客已入场',
  });
});

router.put('/:id/checkout', authenticate, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  
  const visitor = db.visitors.update(id, {
    status: 'checked_out',
    checkOutTime: new Date().toISOString(),
  });

  if (!visitor) {
    return res.status(404).json({
      success: false,
      error: '访客记录不存在',
    });
  }

  res.json({
    success: true,
    data: visitor,
    message: '访客已签退',
  });
});

router.get('/hosts/list', (req, res) => {
  const residents = db.users.findResidents();
  const hosts = residents.map((u) => ({
    id: u.id,
    name: u.name,
    company: u.company,
  }));

  res.json({
    success: true,
    data: hosts,
  });
});

export default router;
