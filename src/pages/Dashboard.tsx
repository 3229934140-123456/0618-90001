import { useState, useEffect } from 'react';
import {
  Building2,
  CalendarCheck,
  Users,
  TrendingUp,
  ArrowRight,
  MapPin,
  Clock,
  QrCode,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { resourceApi, bookingApi, reportApi } from '../utils/api';
import type { Resource, Booking, ReportOverview } from '../../shared/types';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, token } = useAuthStore();
  const navigate = useNavigate();
  const [resources, setResources] = useState<Resource[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!token) return;

      try {
        const [resRes, bookingRes] = await Promise.all([
          resourceApi.list({ status: 'available' }),
          bookingApi.list(token),
        ]);

        if (resRes.success && resRes.data) {
          setResources(resRes.data.slice(0, 4));
        }
        if (bookingRes.success && bookingRes.data) {
          setBookings(bookingRes.data.slice(0, 3));
        }

        if (user?.role === 'admin') {
          const overviewRes = await reportApi.getOverview(token);
          if (overviewRes.success && overviewRes.data) {
            setOverview(overviewRes.data);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token, user?.role]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statusColors: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-700',
    pending: 'bg-amber-100 text-amber-700',
    cancelled: 'bg-red-100 text-red-700',
    completed: 'bg-slate-100 text-slate-700',
  };

  const statusLabels: Record<string, string> = {
    confirmed: '已确认',
    pending: '待支付',
    cancelled: '已取消',
    completed: '已完成',
  };

  const typeLabels: Record<string, string> = {
    desk: '工位',
    office: '独立办公室',
    meeting_room: '会议室',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-slate-900 to-slate-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-amber-400/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute right-20 bottom-0 w-32 h-32 bg-amber-400/10 rounded-full translate-y-1/2" />
        
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">
            你好，{user?.name} 👋
          </h1>
          <p className="text-slate-300 mb-6">
            {user?.role === 'admin'
              ? '今天运营情况一切正常，来看看最新的数据吧。'
              : '欢迎来到共享空间，祝您工作愉快！'}
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/resources')}
              className="px-6 py-2.5 bg-white text-slate-900 rounded-xl font-medium hover:bg-slate-100 transition-colors flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              浏览空间
            </button>
            {user?.role !== 'admin' && (
              <button
                onClick={() => navigate('/my-bookings')}
                className="px-6 py-2.5 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition-colors flex items-center gap-2 backdrop-blur"
              >
                <CalendarCheck className="w-4 h-4" />
                我的预订
              </button>
            )}
          </div>
        </div>
      </div>

      {user?.role === 'admin' && overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-amber-600" />
              </div>
              <span className="text-green-600 text-sm font-medium">+12.5%</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">
              ¥{overview.monthlyRevenue.toLocaleString()}
            </p>
            <p className="text-slate-500 text-sm mt-1">本月收入</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-green-600 text-sm font-medium">上升</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.occupancyRate}%</p>
            <p className="text-slate-500 text-sm mt-1">整体出租率</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <CalendarCheck className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-blue-600 text-sm font-medium">本月</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.totalBookings}</p>
            <p className="text-slate-500 text-sm mt-1">预订总数</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-purple-600 text-sm font-medium">活跃</span>
            </div>
            <p className="text-2xl font-bold text-slate-900">{overview.activeUsers}</p>
            <p className="text-slate-500 text-sm mt-1">活跃用户</p>
          </div>
        </div>
      )}

      {user?.role !== 'admin' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-4">
              <CalendarCheck className="w-6 h-6 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{bookings.length}</p>
            <p className="text-slate-500 text-sm mt-1">我的预订</p>
          </div>

          {user?.role === 'resident' && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                <QrCode className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900">
                {user.freeMeetingCredits}
              </p>
              <p className="text-slate-500 text-sm mt-1">免费会议室时长(小时)</p>
            </div>
          )}

          <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{resources.length}</p>
            <p className="text-slate-500 text-sm mt-1">可预订资源</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">
                {user?.role === 'admin' ? '最新预订' : '我的预订'}
              </h3>
              <button
                onClick={() => navigate(user?.role === 'admin' ? '/admin/resources' : '/my-bookings')}
                className="text-sm text-slate-600 hover:text-slate-900 flex items-center gap-1"
              >
                查看全部 <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {bookings.length === 0 ? (
                <p className="text-center text-slate-400 py-8">暂无预订记录</p>
              ) : (
                bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                    onClick={() => navigate(`/access/${booking.id}`)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                        <Building2 className="w-5 h-5 text-slate-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">
                          {booking.resourceName}
                        </p>
                        <p className="text-sm text-slate-500 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDate(booking.startDate)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusColors[booking.status]}`}
                      >
                        {statusLabels[booking.status]}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 mt-2">
                        ¥{booking.totalAmount}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-2xl border border-slate-200">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">热门资源</h3>
              <button
                onClick={() => navigate('/resources')}
                className="text-sm text-slate-600 hover:text-slate-900 flex items-center gap-1"
              >
                更多 <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {resources.map((resource) => (
                <div
                  key={resource.id}
                  className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/resources/${resource.id}`)}
                >
                  <img
                    src={resource.images[0]}
                    alt={resource.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">
                      {resource.name}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" />
                      {resource.location}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-semibold text-amber-600">
                        ¥{resource.dailyPrice}/天
                      </span>
                      <span className="text-xs text-slate-400">
                        {typeLabels[resource.type]}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
