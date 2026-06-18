import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  MapPin,
  CreditCard,
  Check,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { resourceApi, bookingApi } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import type { Resource, BookingType } from '../../shared/types';

export default function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuthStore();
  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingType, setBookingType] = useState<BookingType>('daily');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [useFreeCredits, setUseFreeCredits] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadResource = async () => {
      if (!id) return;
      try {
        const res = await resourceApi.get(parseInt(id));
        if (res.success && res.data) {
          setResource(res.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadResource();

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    setStartDate(today.toISOString().split('T')[0]);
    setEndDate(tomorrow.toISOString().split('T')[0]);
  }, [id]);

  const calculateTotal = () => {
    if (!resource) return 0;

    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);
    const durationMs = end.getTime() - start.getTime();
    const durationHours = Math.ceil(durationMs / (1000 * 60 * 60));

    let total = 0;

    if (bookingType === 'monthly' && resource.type !== 'meeting_room') {
      total = resource.monthlyPrice;
    } else if (bookingType === 'weekly') {
      total = resource.dailyPrice * 7 * 0.85;
    } else {
      const hourlyRate = resource.dailyPrice / 8;
      total = durationHours * hourlyRate;
    }

    if (
      useFreeCredits &&
      user?.role === 'resident' &&
      resource.type === 'meeting_room' &&
      user.freeMeetingCredits > 0
    ) {
      const durationHours = Math.ceil(
        (new Date(`${endDate}T${endTime}`).getTime() -
          new Date(`${startDate}T${startTime}`).getTime()) /
          (1000 * 60 * 60)
      );
      const creditsToUse = Math.min(user.freeMeetingCredits, durationHours);
      const hourlyRate = resource.dailyPrice / 8;
      total = (durationHours - creditsToUse) * hourlyRate;
    }

    return Math.round(total * 100) / 100;
  };

  const getDurationHours = () => {
    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);
    const durationMs = end.getTime() - start.getTime();
    return Math.max(1, Math.ceil(durationMs / (1000 * 60 * 60)));
  };

  const getFreeCreditsUsed = () => {
    if (!resource || !user || user.role !== 'resident' || resource.type !== 'meeting_room') return 0;
    if (!useFreeCredits) return 0;
    return Math.min(user.freeMeetingCredits, getDurationHours());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token || !resource) return;

    const durationHours = getDurationHours();
    if (durationHours < resource.minBookingHours) {
      setError(`最少预订时长为 ${resource.minBookingHours} 小时`);
      return;
    }

    if (new Date(`${startDate}T${startTime}`) >= new Date(`${endDate}T${endTime}`)) {
      setError('结束时间必须晚于开始时间');
      return;
    }

    setSubmitting(true);

    try {
      const res = await bookingApi.create(
        {
          resourceId: resource.id,
          startDate: `${startDate}T${startTime}:00`,
          endDate: `${endDate}T${endTime}:00`,
          type: bookingType,
          useFreeCredits,
        },
        token
      );

      if (res.success && res.data) {
        if (useFreeCredits && getFreeCreditsUsed() > 0 && user) {
          updateUser({
            freeMeetingCredits: user.freeMeetingCredits - getFreeCreditsUsed(),
          });
        }
        navigate(`/access/${res.data.id}`);
      } else {
        setError(res.error || '预订失败');
      }
    } catch (err) {
      setError('预订失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">资源不存在</p>
      </div>
    );
  }

  const total = calculateTotal();
  const durationHours = getDurationHours();
  const freeCreditsUsed = getFreeCreditsUsed();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => navigate(`/resources/${resource.id}`)}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>返回资源详情</span>
      </button>

      <h1 className="text-2xl font-bold text-slate-900">确认预订</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex gap-4">
              <img
                src={resource.images[0]}
                alt={resource.name}
                className="w-24 h-24 rounded-xl object-cover"
              />
              <div>
                <h3 className="font-semibold text-slate-900 text-lg">
                  {resource.name}
                </h3>
                <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-4 h-4" />
                  {resource.location}
                </p>
                <p className="text-amber-600 font-semibold mt-2">
                  ¥{resource.dailyPrice}/天
                  {resource.monthlyPrice > 0 && ` · ¥${resource.monthlyPrice}/月`}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
            <div>
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-amber-500" />
                预订类型
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {(['daily', 'weekly', 'monthly'] as BookingType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setBookingType(type)}
                    disabled={type === 'monthly' && resource.type === 'meeting_room'}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      bookingType === type
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 hover:border-slate-300'
                    } ${type === 'monthly' && resource.type === 'meeting_room' ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <p className={`font-medium ${bookingType === type ? 'text-slate-900' : 'text-slate-600'}`}>
                      {type === 'daily' ? '日租' : type === 'weekly' ? '周租' : '月租'}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {type === 'daily' ? '按天计费' : type === 'weekly' ? '85折优惠' : '长期更划算'}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  开始日期
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  结束日期
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
                  required
                />
              </div>
            </div>

            {bookingType === 'daily' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    开始时间
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    结束时间
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
              <Clock className="w-5 h-5 text-slate-400" />
              <span className="text-sm text-slate-600">
                预订时长：约 <span className="font-medium text-slate-900">{durationHours}</span> 小时
              </span>
            </div>

            {user?.role === 'resident' && resource.type === 'meeting_room' && user.freeMeetingCredits > 0 && (
              <div className="p-4 bg-green-50 rounded-xl">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useFreeCredits}
                    onChange={(e) => setUseFreeCredits(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-slate-300 text-green-600 focus:ring-green-500"
                  />
                  <div>
                    <p className="font-medium text-green-800">使用免费会议时长</p>
                    <p className="text-sm text-green-600">
                      剩余 {user.freeMeetingCredits} 小时，本次使用 {freeCreditsUsed} 小时
                    </p>
                  </div>
                </label>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                {error}
              </div>
            )}
          </form>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-amber-500" />
              费用明细
            </h3>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">基础费用</span>
                <span className="text-slate-900">¥{total}</span>
              </div>
              {freeCreditsUsed > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-green-600">免费时长抵扣</span>
                  <span className="text-green-600">-¥{Math.round(freeCreditsUsed * (resource.dailyPrice / 8) * 100) / 100}</span>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-4 mb-6">
              <div className="flex justify-between items-baseline">
                <span className="text-slate-700 font-medium">应付金额</span>
                <span className="text-2xl font-bold text-amber-600">¥{total}</span>
              </div>
            </div>

            {user?.role === 'resident' && resource.type !== 'meeting_room' && (
              <div className="p-3 bg-amber-50 rounded-lg mb-4">
                <p className="text-sm text-amber-700 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  驻场客户将计入月度结算
                </p>
              </div>
            )}

            <button
              type="submit"
              form="booking-form"
              onClick={handleSubmit}
              disabled={submitting || resource.status !== 'available'}
              className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-900/20"
            >
              {submitting ? '提交中...' : total === 0 ? '确认预订' : '立即支付'}
            </button>

            <p className="text-xs text-slate-400 text-center mt-4">
              点击确认即表示您同意我们的服务条款
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
