import { Router } from 'express';
import { db } from '../data/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import type { CreateBookingRequest, BookingType, ResourceType } from '../../../shared/types';

const router = Router();

router.get('/', authenticate, (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const user = db.users.findById(userId);
  
  let bookings;
  if (user?.role === 'admin') {
    bookings = db.bookings.findAll();
  } else {
    bookings = db.bookings.findAll({ userId });
  }

  res.json({
    success: true,
    data: bookings,
  });
});

router.get('/:id', authenticate, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const booking = db.bookings.findById(id);

  if (!booking) {
    return res.status(404).json({
      success: false,
      error: '预订不存在',
    });
  }

  const userId = req.user!.id;
  const user = db.users.findById(userId);
  if (user?.role !== 'admin' && booking.userId !== userId) {
    return res.status(403).json({
      success: false,
      error: '无权限查看此预订',
    });
  }

  res.json({
    success: true,
    data: booking,
  });
});

router.post('/', authenticate, (req: AuthRequest, res) => {
  const { resourceId, startDate, endDate, type, useFreeCredits } = req.body as CreateBookingRequest;
  const userId = req.user!.id;

  const resource = db.resources.findById(resourceId);
  if (!resource) {
    return res.status(404).json({
      success: false,
      error: '资源不存在',
    });
  }

  if (resource.status !== 'available') {
    return res.status(400).json({
      success: false,
      error: '该资源当前不可预订',
    });
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const durationMs = end.getTime() - start.getTime();
  const durationHours = Math.ceil(durationMs / (1000 * 60 * 60));

  if (durationHours < resource.minBookingHours) {
    return res.status(400).json({
      success: false,
      error: `最少预订时长为 ${resource.minBookingHours} 小时`,
    });
  }

  const user = db.users.findById(userId)!;
  let totalAmount = 0;
  let freeCreditsUsed = 0;

  if (type === 'monthly' && resource.type !== 'meeting_room') {
    totalAmount = resource.monthlyPrice;
  } else if (type === 'weekly') {
    totalAmount = resource.dailyPrice * 7 * 0.85;
  } else {
    if (resource.type === 'meeting_room' && user.role === 'resident' && useFreeCredits) {
      const hourlyRate = resource.dailyPrice / 8;
      if (user.freeMeetingCredits >= durationHours) {
        freeCreditsUsed = durationHours;
        totalAmount = 0;
      } else {
        freeCreditsUsed = user.freeMeetingCredits;
        totalAmount = (durationHours - freeCreditsUsed) * hourlyRate;
      }
    } else {
      const hourlyRate = resource.dailyPrice / 8;
      totalAmount = durationHours * hourlyRate;
    }
  }

  totalAmount = Math.round(totalAmount * 100) / 100;

  if (freeCreditsUsed > 0) {
    db.users.update(userId, {
      freeMeetingCredits: user.freeMeetingCredits - freeCreditsUsed,
    });
  }

  const booking = db.bookings.create({
    resourceId,
    resourceName: resource.name,
    resourceType: resource.type,
    userId,
    userName: user.name,
    startDate,
    endDate,
    durationHours,
    type,
    totalAmount,
    status: totalAmount === 0 || user.role === 'resident' ? 'confirmed' : 'pending',
    paymentStatus: totalAmount === 0 ? 'paid' : (user.role === 'resident' ? 'monthly_settlement' : 'unpaid'),
    freeMeetingCreditsUsed: freeCreditsUsed,
  });

  res.status(201).json({
    success: true,
    data: booking,
  });
});

router.put('/:id/pay', authenticate, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const userId = req.user!.id;

  const booking = db.bookings.findById(id);
  if (!booking) {
    return res.status(404).json({
      success: false,
      error: '预订不存在',
    });
  }

  if (booking.userId !== userId) {
    return res.status(403).json({
      success: false,
      error: '无权限操作此预订',
    });
  }

  const updated = db.bookings.update(id, {
    status: 'confirmed',
    paymentStatus: 'paid',
  });

  res.json({
    success: true,
    data: updated,
    message: '支付成功',
  });
});

router.put('/:id/cancel', authenticate, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const userId = req.user!.id;

  const booking = db.bookings.findById(id);
  if (!booking) {
    return res.status(404).json({
      success: false,
      error: '预订不存在',
    });
  }

  const user = db.users.findById(userId)!;
  if (user.role !== 'admin' && booking.userId !== userId) {
    return res.status(403).json({
      success: false,
      error: '无权限操作此预订',
    });
  }

  if (booking.freeMeetingCreditsUsed > 0) {
    db.users.update(booking.userId, {
      freeMeetingCredits: user.freeMeetingCredits + booking.freeMeetingCreditsUsed,
    });
  }

  const updated = db.bookings.update(id, {
    status: 'cancelled',
  });

  res.json({
    success: true,
    data: updated,
    message: '预订已取消',
  });
});

export default router;
