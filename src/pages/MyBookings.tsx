import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Building2,
  Clock,
  QrCode,
  XCircle,
  CheckCircle,
  AlertCircle,
  CreditCard,
} from 'lucide-react';
import { bookingApi } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import type { Booking } from '../../shared/types';

export default function MyBookings() {
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const loadBookings = async () => {
      if (!token) return;
      try {
        const res = await bookingApi.list(token);
        if (res.success && res.data) {
          setBookings(res.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, [token]);

  const handleCancel = async (id: number) => {
    if (!token) return;
    if (!confirm('确定要取消这个预订吗？')) return;

    try {
      const res = await bookingApi.cancel(id, token);
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePay = async (id: number) => {
    if (!token) return;

    try {
      const res = await bookingApi.pay(id, token);
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === id ? { ...b, status: 'confirmed', paymentStatus: 'paid' } : b
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredBookings = bookings.filter((b) =>
    filter === 'all' ? true : b.status === filter
  );

  const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
    confirmed: { label: '已确认', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    pending: { label: '待支付', color: 'bg-amber-100 text-amber-700', icon: AlertCircle },
    cancelled: { label: '已取消', color: 'bg-red-100 text-red-700', icon: XCircle },
    completed: { label: '已完成', color: 'bg-slate-100 text-slate-700', icon: CheckCircle },
  };

  const typeLabels: Record<string, string> = {
    daily: '日租',
    weekly: '周租',
    monthly: '月租',
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filterTabs = [
    { key: 'all', label: '全部' },
    { key: 'confirmed', label: '已确认' },
    { key: 'pending', label: '待支付' },
    { key: 'cancelled', label: '已取消' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">我的预订</h1>
          <p className="text-slate-500 mt-1">查看和管理您的所有预订记录</p>
        </div>
        <button
          onClick={() => navigate('/resources')}
          className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center gap-2"
        >
          <Building2 className="w-4 h-4" />
          预订新空间
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filter === tab.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {filteredBookings.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">暂无预订记录</p>
              <button
                onClick={() => navigate('/resources')}
                className="mt-4 text-amber-600 hover:text-amber-700 font-medium"
              >
                去预订
              </button>
            </div>
          ) : (
            filteredBookings.map((booking) => {
              const config = statusConfig[booking.status];
              const StatusIcon = config.icon;

              return (
                <div
                  key={booking.id}
                  className="p-6 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center">
                        <Building2 className="w-8 h-8 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900 text-lg">
                          {booking.resourceName}
                        </h3>
                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {typeLabels[booking.type]} · {booking.durationHours}小时
                          </span>
                          <span className="flex items-center gap-1">
                            <CalendarDays className="w-4 h-4" />
                            {formatDate(booking.startDate)}
                          </span>
                        </div>
                        {booking.freeMeetingCreditsUsed > 0 && (
                          <p className="text-xs text-green-600 mt-2">
                            使用免费时长 {booking.freeMeetingCreditsUsed} 小时
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${config.color}`}
                      >
                        <StatusIcon className="w-4 h-4" />
                        {config.label}
                      </span>
                      <p className="text-xl font-bold text-slate-900 mt-3">
                        ¥{booking.totalAmount}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-4 pt-4 border-t border-slate-100">
                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => navigate(`/access/${booking.id}`)}
                        className="px-4 py-2 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition-colors flex items-center gap-2 text-sm"
                      >
                        <QrCode className="w-4 h-4" />
                        门禁二维码
                      </button>
                    )}
                    {booking.status === 'pending' && (
                      <button
                        onClick={() => handlePay(booking.id)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2 text-sm"
                      >
                        <CreditCard className="w-4 h-4" />
                        立即支付
                      </button>
                    )}
                    {(booking.status === 'confirmed' || booking.status === 'pending') && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="px-4 py-2 border border-slate-300 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition-colors flex items-center gap-2 text-sm"
                      >
                        <XCircle className="w-4 h-4" />
                        取消预订
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
