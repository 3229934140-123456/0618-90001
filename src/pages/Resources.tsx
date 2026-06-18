import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Clock,
  Users,
  Search,
  Filter,
  ChevronRight,
} from 'lucide-react';
import { resourceApi } from '../utils/api';
import type { Resource, ResourceType } from '../../shared/types';

const typeLabels: Record<string, string> = {
  all: '全部',
  desk: '工位',
  office: '独立办公室',
  meeting_room: '会议室',
};

export default function Resources() {
  const navigate = useNavigate();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadResources = async () => {
      setLoading(true);
      try {
        const params: { type?: string } = {};
        if (activeType !== 'all') {
          params.type = activeType;
        }
        const res = await resourceApi.list(params);
        if (res.success && res.data) {
          setResources(res.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadResources();
  }, [activeType]);

  const filteredResources = resources.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">空间资源</h1>
          <p className="text-slate-500 mt-1">浏览并预订您需要的办公空间</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索资源名称或位置..."
              className="w-full pl-12 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-400" />
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
              {Object.entries(typeLabels).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setActiveType(key)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeType === key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
        </div>
      ) : filteredResources.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">暂无符合条件的资源</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((resource) => (
            <div
              key={resource.id}
              onClick={() => navigate(`/resources/${resource.id}`)}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={resource.images[0]}
                  alt={resource.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusColors[resource.status]}`}
                  >
                    {statusLabels[resource.status]}
                  </span>
                </div>
                <div className="absolute top-4 right-4">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-white/90 backdrop-blur text-slate-700">
                    {typeLabels[resource.type]}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {resource.name}
                </h3>

                <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                  {resource.description}
                </p>

                <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {resource.location}
                  </span>
                  {resource.capacity && (
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {resource.capacity}人
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  {resource.amenities.slice(0, 3).map((amenity, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-slate-100 rounded-md text-xs text-slate-600"
                    >
                      {amenity}
                    </span>
                  ))}
                  {resource.amenities.length > 3 && (
                    <span className="text-xs text-slate-400">
                      +{resource.amenities.length - 3}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div>
                    <span className="text-2xl font-bold text-amber-600">
                      ¥{resource.dailyPrice}
                    </span>
                    <span className="text-sm text-slate-400">/天</span>
                  </div>
                  <button className="flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium text-sm group">
                    查看详情
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
