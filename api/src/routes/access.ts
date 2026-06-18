import { Router } from 'express';
import { db } from '../data/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import crypto from 'crypto';

const router = Router();

router.get('/:bookingId/qrcode', authenticate, (req: AuthRequest, res) => {
  const bookingId = parseInt(req.params.bookingId);
  const userId = req.user!.id;

  const booking = db.bookings.findById(bookingId);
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
      error: '无权限访问此门禁码',
    });
  }

  if (booking.status !== 'confirmed') {
    return res.status(400).json({
      success: false,
      error: '预订未确认，无法生成门禁码',
    });
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = booking.endDate;

  const qrCodeData = JSON.stringify({
    bookingId,
    token,
    userId,
    resourceName: booking.resourceName,
    expiresAt,
  });

  res.json({
    success: true,
    data: {
      bookingId,
      token,
      expiresAt,
      qrCodeData,
      resourceName: booking.resourceName,
      userName: booking.userName,
    },
  });
});

router.post('/verify', (req, res) => {
  const { qrCodeData } = req.body;

  try {
    const data = JSON.parse(qrCodeData);
    const { bookingId, expiresAt } = data;

    const booking = db.bookings.findById(bookingId);
    if (!booking) {
      return res.status(400).json({
        success: false,
        error: '无效的门禁码',
      });
    }

    const now = new Date();
    const expDate = new Date(expiresAt);

    if (now > expDate) {
      return res.status(400).json({
        success: false,
        error: '门禁码已过期',
      });
    }

    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        error: '预订状态无效',
      });
    }

    res.json({
      success: true,
      data: {
        valid: true,
        booking,
      },
      message: '门禁验证通过',
    });
  } catch (e) {
    return res.status(400).json({
      success: false,
      error: '无效的二维码数据',
    });
  }
});

export default router;
