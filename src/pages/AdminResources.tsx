import { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  Search,
  Filter,
  MapPin,
} from 'lucide-react';
import { resourceApi } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import type { Resource, ResourceType } from '../../../shared/types';

const typeLabels: Record<string, string> = {
  all: '全部',
  desk: '工位',
  office: '独立办公室',
  meeting_room: '会议室',
};

const statusLabels: Record<string, string> = {
  available: '可预订',
  occupied: '已占用',
  maintenance: '维护中',
};

const statusColors: Record<string, string> = {
  available: 'bg-green-100 text-green-700',
  occupied: 'bg-red-100 text-red-700',
  maintenance: 'bg-amber-100 text-amber-700',
};

export default function AdminResources() {
  const { token } = useAuthStore();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'desk' as ResourceType,
    description: '',
    capacity: '',
    dailyPrice: '',
    monthlyPrice: '',
    minBookingHours: '1',
    amenities: '',
    location: '',
    status: 'available' as const,
    area: '',
    floor: '',
  });

  useEffect(() => {
    loadResources();
  }, [token, typeFilter]);

  const loadResources = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params: { type?: string } = {};
      if (typeFilter !== 'all') {
        params.type = typeFilter;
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

  const handleAdd = () => {
    setEditingResource(null);
    setFormData({
      name: '',
      type: 'desk',
      description: '',
      capacity: '',
      dailyPrice: '',
      monthlyPrice: '',
      minBookingHours: '1',
      amenities: '',
      location: '',
      status: 'available',
      area: '',
      floor: '',
    });
    setShowModal(true);
  };

  const handleEdit = (resource: Resource) => {
    setEditingResource(resource);
    setFormData({
      name: resource.name,
      type: resource.type,
      description: resource.description,
      capacity: resource.capacity?.toString() || '',
      dailyPrice: resource.dailyPrice.toString(),
      monthlyPrice: resource.monthlyPrice.toString(),
      minBookingHours: resource.minBookingHours.toString(),
      amenities: resource.amenities.join(', '),
      location: resource.location,
      status: resource.status as 'available' | 'occupied' | 'maintenance',
      area: resource.area?.toString() || '',
      floor: resource.floor?.toString() || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!token) return;
    if (!confirm('确定要删除这个资源吗？')) return;

    try {
      const res = await resourceApi.delete(id, token);
      if (res.success) {
        setResources((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const data = {
      name: formData.name,
      type: formData.type,
      description: formData.description,
      capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
      dailyPrice: parseFloat(formData.dailyPrice),
      monthlyPrice: parseFloat(formData.monthlyPrice),
      minBookingHours: parseInt(formData.minBookingHours) || 1,
      amenities: formData.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      location: formData.location,
      status: formData.status,
      area: formData.area ? parseFloat(formData.area) : undefined,
      floor: formData.floor ? parseInt(formData.floor) : undefined,
      images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
    };

    try {
      let res;
      if (editingResource) {
        res = await resourceApi.update(editingResource.id, data, token);
      } else {
        res = await resourceApi.create(data, token);
      }

      if (res.success) {
        setShowModal(false);
        loadResources();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredResources = resources.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">资源管理</h1>
          <p className="text-slate-500 mt-1">管理空间内的所有资源</p>
        </div>
        <button
          onClick={handleAdd}
          className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          新增资源
        </button>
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
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent bg-white"
            >
              {Object.entries(typeLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-600">
                    资源名称
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-600">
                    类型
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-600">
                    位置
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-600">
                    日租价格
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-slate-600">
                    状态
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-slate-600">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredResources.map((resource) => (
                  <tr key={resource.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resource.images[0]}
                          alt={resource.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-medium text-slate-900">
                            {resource.name}
                          </p>
                          {resource.capacity && (
                            <p className="text-xs text-slate-500">
                              容纳 {resource.capacity} 人
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {typeLabels[resource.type]}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {resource.location}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-900 font-medium">
                      ¥{resource.dailyPrice}/天
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${statusColors[resource.status]}`}
                      >
                        {statusLabels[resource.status]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(resource)}
                          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(resource.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredResources.length === 0 && (
            <div className="p-12 text-center">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">暂无资源</p>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingResource ? '编辑资源' : '新增资源'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  资源名称 *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    资源类型 *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        type: e.target.value as ResourceType,
                      })
                    }
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent bg-white"
                    required
                  >
                    <option value="desk">工位</option>
                    <option value="office">独立办公室</option>
                    <option value="meeting_room">会议室</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    状态
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as
                          | 'available'
                          | 'occupied'
                          | 'maintenance',
                      })
                    }
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent bg-white"
                  >
                    <option value="available">可预订</option>
                    <option value="occupied">已占用</option>
                    <option value="maintenance">维护中</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  描述
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    日租价格 *
                  </label>
                  <input
                    type="number"
                    value={formData.dailyPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, dailyPrice: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    月租价格
                  </label>
                  <input
                    type="number"
                    value={formData.monthlyPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, monthlyPrice: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    最少预订时长(小时)
                  </label>
                  <input
                    type="number"
                    value={formData.minBookingHours}
                    onChange={(e) =>
                      setFormData({ ...formData, minBookingHours: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    容纳人数
                  </label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    位置
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    楼层
                  </label>
                  <input
                    type="number"
                    value={formData.floor}
                    onChange={(e) =>
                      setFormData({ ...formData, floor: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  配套设施(逗号分隔)
                </label>
                <input
                  type="text"
                  value={formData.amenities}
                  onChange={(e) =>
                    setFormData({ ...formData, amenities: e.target.value })
                  }
                  placeholder="高速WiFi, 储物柜, 人体工学椅"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 border border-slate-300 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors"
                >
                  {editingResource ? '保存' : '创建'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
