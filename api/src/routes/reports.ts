import { Router } from 'express';
import { db } from '../data/database';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';
import type { ResourceType } from '../../../shared/types';

const router = Router();

router.get('/overview', authenticate, requireAdmin, (_req: AuthRequest, res) => {
  const resources = db.resources.findAll();
  const bookings = db.bookings.findAll();
  const users = db.users.findAll();

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const occupiedResources = new Set(
    confirmedBookings.map((b) => b.resourceId)
  ).size;
  
  const occupancyRate = resources.length > 0 
    ? Math.round((occupiedResources / resources.length) * 100 * 10) / 10 
    : 0;
  const vacancyRate = Math.round((100 - occupancyRate) * 10) / 10;

  const monthlyRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const activeUsers = users.filter((u) => u.role !== 'admin').length;

  res.json({
    success: true,
    data: {
      occupancyRate,
      vacancyRate,
      monthlyRevenue,
      totalBookings: bookings.length,
      activeUsers,
    },
  });
});

router.get('/revenue-by-type', authenticate, requireAdmin, (_req: AuthRequest, res) => {
  const bookings = db.bookings.findAll({ status: 'confirmed' });
  
  const revenueMap: Record<string, number> = {
    desk: 0,
    office: 0,
    meeting_room: 0,
  };

  bookings.forEach((b) => {
    if (revenueMap[b.resourceType] !== undefined) {
      revenueMap[b.resourceType] += b.totalAmount;
    }
  });

  const typeLabels: Record<string, string> = {
    desk: '工位',
    office: '独立办公室',
    meeting_room: '会议室',
  };

  const revenueByType = Object.entries(revenueMap).map(([type, amount]) => ({
    type: typeLabels[type] || type,
    typeKey: type,
    amount: Math.round(amount * 100) / 100,
  }));

  res.json({
    success: true,
    data: revenueByType,
  });
});

router.get('/occupancy-by-resource', authenticate, requireAdmin, (_req: AuthRequest, res) => {
  const resources = db.resources.findAll();
  const bookings = db.bookings.findAll({ status: 'confirmed' });

  const occupancyByResource = resources.map((r) => {
    const resourceBookings = bookings.filter((b) => b.resourceId === r.id);
    const totalBookedHours = resourceBookings.reduce((sum, b) => sum + b.durationHours, 0);
    const rate = Math.min(100, Math.round((totalBookedHours / 200) * 100 * 10) / 10);
    
    return {
      id: r.id,
      name: r.name,
      rate,
      type: r.type as ResourceType,
    };
  });

  res.json({
    success: true,
    data: occupancyByResource.sort((a, b) => b.rate - a.rate),
  });
});

router.get('/monthly-trend', authenticate, requireAdmin, (_req: AuthRequest, res) => {
  const monthlyTrend = [
    { month: '1月', revenue: 45000, bookings: 28 },
    { month: '2月', revenue: 52000, bookings: 35 },
    { month: '3月', revenue: 48000, bookings: 32 },
    { month: '4月', revenue: 61000, bookings: 42 },
    { month: '5月', revenue: 58000, bookings: 38 },
    { month: '6月', revenue: 72000, bookings: 48 },
  ];

  res.json({
    success: true,
    data: monthlyTrend,
  });
});

router.get('/full-report', authenticate, requireAdmin, (_req: AuthRequest, res) => {
  const resources = db.resources.findAll();
  const bookings = db.bookings.findAll();
  const users = db.users.findAll();

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const occupiedResources = new Set(
    confirmedBookings.map((b) => b.resourceId)
  ).size;
  
  const occupancyRate = resources.length > 0 
    ? Math.round((occupiedResources / resources.length) * 100 * 10) / 10 
    : 0;
  const vacancyRate = Math.round((100 - occupancyRate) * 10) / 10;

  const monthlyRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const activeUsers = users.filter((u) => u.role !== 'admin').length;

  const revenueMap: Record<string, number> = {
    desk: 0,
    office: 0,
    meeting_room: 0,
  };
  confirmedBookings.forEach((b) => {
    if (revenueMap[b.resourceType] !== undefined) {
      revenueMap[b.resourceType] += b.totalAmount;
    }
  });
  const typeLabels: Record<string, string> = {
    desk: '工位',
    office: '独立办公室',
    meeting_room: '会议室',
  };
  const revenueByType = Object.entries(revenueMap).map(([type, amount]) => ({
    type: typeLabels[type] || type,
    amount: Math.round(amount * 100) / 100,
  }));

  const occupancyByResource = resources.map((r) => {
    const resourceBookings = confirmedBookings.filter((b) => b.resourceId === r.id);
    const totalBookedHours = resourceBookings.reduce((sum, b) => sum + b.durationHours, 0);
    const rate = Math.min(100, Math.round((totalBookedHours / 200) * 100 * 10) / 10);
    
    return {
      name: r.name,
      rate,
      type: r.type as ResourceType,
    };
  });

  const monthlyTrend = [
    { month: '1月', revenue: 45000, bookings: 28 },
    { month: '2月', revenue: 52000, bookings: 35 },
    { month: '3月', revenue: 48000, bookings: 32 },
    { month: '4月', revenue: 61000, bookings: 42 },
    { month: '5月', revenue: 58000, bookings: 38 },
    { month: '6月', revenue: 72000, bookings: 48 },
  ];

  res.json({
    success: true,
    data: {
      overview: {
        occupancyRate,
        vacancyRate,
        monthlyRevenue,
        totalBookings: bookings.length,
        activeUsers,
      },
      revenueByType,
      occupancyByResource: occupancyByResource.sort((a, b) => b.rate - a.rate),
      monthlyTrend,
    },
  });
});

export default router;
