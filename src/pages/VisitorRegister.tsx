import { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Clock,
  CheckCircle,
  LogOut,
  Bell,
} from 'lucide-react';
import { visitorApi } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import type { Visitor } from '../../../shared/types';

interface Host {
  id: number;
  name: string;
  company: string;
}

export default function VisitorRegister() {
  const { user, token } = useAuthStore();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [hosts, setHosts] = useState<Host[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [hostId, setHostId] = useState<number | ''>('');
  const [purpose, setPurpose] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const loadData = async () => {
      try {
        const [hostsRes] = await Promise.all([visitorApi.getHosts()]);
        if (hostsRes.success && hostsRes.data) {
          setHosts(hostsRes.data);
        }

        if (isAdmin && token) {
          const visitorsRes = await visitorApi.list(token);
          if (visitorsRes.success && visitorsRes.data) {
            setVisitors(visitorsRes.data);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isAdmin, token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hostId) return;

    setSubmitting(true);
    setMessage('');

    try {
      const res = await visitorApi.register({
        name,
        phone,
        company,
        hostId,
        purpose,
      });

      if (res.success) {
        setMessage('登记成功！已通知被访人前来接待');
        setName('');
        setPhone('');
        setCompany('');
        setHostId('');
        setPurpose('');
        
        if (isAdmin && res.data) {
          setVisitors((prev) => [res.data, ...prev]);
        }
      } else {
        setMessage(res.error || '登记失败');
      }
    } catch (e) {
      setMessage('登记失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckout = async (id: number) => {
    if (!token) return;
    try {
      const res = await visitorApi.checkout(id, token);
      if (res.success) {
        setVisitors((prev) =>
          prev.map((v) =>
            v.id === id ? { ...v, status: 'checked_out', checkOutTime: new Date().toISOString() } : v
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const statusConfig: Record<string, { label: string; color: string; icon: typeof Clock }> = {
    waiting: { label: '等待接待', color: 'bg-amber-100 text-amber-700', icon: Bell },
    checked_in: { label: '已入场', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    checked_out: { label: '已离开', color: 'bg-slate-100 text-slate-700', icon: LogOut },
  };

  const formatTime = (timeStr: string) => {
    const date = new Date(timeStr);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">访客登记</h1>
          <p className="text-slate-500 mt-1">
            {isAdmin ? '管理访客登记和访问记录' : '登记访客信息，通知被访人'}
          </p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            新增访客
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-slate-900">访客登记表</h2>
            <button
              onClick={() => setShowForm(false)}
              className="text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                访客姓名 *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
                placeholder="请输入访客姓名"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                联系电话 *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
                placeholder="请输入联系电话"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                所属公司
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
                placeholder="请输入公司名称"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                被访人 *
              </label>
              <select
                value={hostId}
                onChange={(e) => setHostId(parseInt(e.target.value) || '')}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all bg-white"
                required
              >
                <option value="">请选择被访人</option>
                {hosts.map((host) => (
                  <option key={host.id} value={host.id}>
                    {host.name} - {host.company}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                来访事由
              </label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent transition-all"
                placeholder="请输入来访事由"
              />
            </div>

            {message && (
              <div
                className={`md:col-span-2 p-4 rounded-xl text-sm ${
                  message.includes('成功')
                    ? 'bg-green-50 border border-green-200 text-green-700'
                    : 'bg-red-50 border border-red-200 text-red-700'
                }`}
              >
                {message}
              </div>
            )}

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? '提交中...' : '登记访客'}
              </button>
            </div>
          </form>
        </div>
      )}

      {isAdmin && (
        <div className="bg-white rounded-2xl border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">访客记录</h2>
          </div>

          {loading ? (
            <div className="p-12 flex justify-center">
              <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
            </div>
          ) : visitors.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">暂无访客记录</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visitors.map((visitor) => {
                const config = statusConfig[visitor.status];
                const StatusIcon = config.icon;

                return (
                  <div key={visitor.id} className="p-6 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                          <Users className="w-6 h-6 text-slate-400" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{visitor.name}</p>
                          <p className="text-sm text-slate-500">
                            {visitor.company || '个人'} · 来访：{visitor.hostName}
                          </p>
                          {visitor.purpose && (
                            <p className="text-xs text-slate-400 mt-1">
                              事由：{visitor.purpose}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${config.color}`}
                        >
                          <StatusIcon className="w-3.5 h-3.5" />
                          {config.label}
                        </span>
                        <p className="text-sm text-slate-500 mt-2 flex items-center gap-1 justify-end">
                          <Clock className="w-3.5 h-3.5" />
                          入场：{formatTime(visitor.checkInTime)}
                        </p>
                        {visitor.checkOutTime && (
                          <p className="text-xs text-slate-400 mt-1">
                            离场：{formatTime(visitor.checkOutTime)}
                          </p>
                        )}
                      </div>

                      {visitor.status === 'checked_in' && (
                        <button
                          onClick={() => handleCheckout(visitor.id)}
                          className="ml-4 px-4 py-2 text-sm text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                          签退
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
