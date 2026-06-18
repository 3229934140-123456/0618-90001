import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Clock,
  Users,
  Check,
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Sparkles,
} from 'lucide-react';
import { resourceApi } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import type { Resource } from '../../shared/types';

export default function ResourceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);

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
  }, [id]);

  const typeLabels: Record<string, string> = {
    desk: '工位',
    office: '独立办公室',
    meeting_room: '会议室',
  };

  const statusColors: Record<string, string> = {
    available: 'bg-green-100 text-green-700',
    occupied: 'bg-red-100 text-red-700',
    maintenance: 'bg-amber-100 text-amber-700',
  };

  const statusLabels: Record<string, string> = {
    available: '可预订',
    occupied: '已占用',
    maintenance: '维护中',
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
        <button
          onClick={() => navigate('/resources')}
          className="mt-4 text-amber-600 hover:text-amber-700"
        >
          返回资源列表
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/resources')}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>返回列表</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="relative h-80">
              <img
                src={resource.images[0]}
                alt={resource.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-6 left-6 flex gap-3">
                <span
                  className={`inline-block px-4 py-1.5 rounded-full text-sm font-medium ${statusColors[resource.status]}`}
                >
                  {statusLabels[resource.status]}
                </span>
                <span className="inline-block px-4 py-1.5 rounded-full text-sm font-medium bg-white/90 backdrop-blur text-slate-700">
                  {typeLabels[resource.type]}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {resource.name}
                </h1>
                <p className="text-slate-500 mt-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {resource.location}
                  {resource.floor && ` · ${resource.floor}楼`}
                  {resource.area && ` · ${resource.area}㎡`}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  资源介绍
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {resource.description}
                </p>
              </div>

              {resource.capacity && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    容纳人数
                  </h3>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Users className="w-5 h-5 text-amber-500" />
                    <span>最多容纳 {resource.capacity} 人</span>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  配套设施
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {resource.amenities.map((amenity, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 px-4 py-3 bg-slate-50 rounded-xl"
                    >
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-sm text-slate-700">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  预订规则
                </h3>
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock className="w-5 h-5 text-amber-500" />
                  <span>最少预订时长：{resource.minBookingHours} 小时</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-6">
            <div className="mb-6">
              <p className="text-sm text-slate-500 mb-1">价格</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-amber-600">
                  ¥{resource.dailyPrice}
                </span>
                <span className="text-slate-400">/天</span>
              </div>
              {resource.monthlyPrice > 0 && (
                <p className="text-sm text-slate-500 mt-2">
                  月付：¥{resource.monthlyPrice}/月
                </p>
              )}
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <CalendarDays className="w-4 h-4 text-slate-400" />
                <span>灵活选择日期和时长</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <CreditCard className="w-4 h-4 text-slate-400" />
                <span>支持在线支付和月结</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Sparkles className="w-4 h-4 text-slate-400" />
                <span>预订成功自动生成门禁码</span>
              </div>
            </div>

            {user?.role === 'resident' && resource.type === 'meeting_room' && (
              <div className="p-4 bg-green-50 rounded-xl mb-6">
                <p className="text-sm text-green-700 font-medium">
                  您的免费会议时长剩余 {user.freeMeetingCredits} 小时
                </p>
                <p className="text-xs text-green-600 mt-1">
                  预订会议室可优先使用免费时长
                </p>
              </div>
            )}

            <button
              onClick={() => navigate(`/booking/${resource.id}`)}
              disabled={resource.status !== 'available'}
              className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-900/20"
            >
              {resource.status === 'available' ? '立即预订' : '暂不可预订'}
            </button>

            {resource.status !== 'available' && (
              <p className="text-center text-sm text-slate-500 mt-3">
                {statusLabels[resource.status]}，请选择其他资源
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
