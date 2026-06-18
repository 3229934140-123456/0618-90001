import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  Building2,
  CalendarCheck,
  Users,
  DollarSign,
  BarChart3,
} from 'lucide-react';
import { reportApi } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import type {
  ReportOverview,
  RevenueByType,
  OccupancyByResource,
  MonthlyTrend,
} from '../../../shared/types';

const COLORS = ['#0f172a', '#f59e0b', '#10b981', '#6366f1', '#ec4899'];

export default function Reports() {
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [revenueByType, setRevenueByType] = useState<RevenueByType[]>([]);
  const [occupancyByResource, setOccupancyByResource] = useState<
    OccupancyByResource[]
  >([]);
  const [monthlyTrend, setMonthlyTrend] = useState<MonthlyTrend[]>([]);

  useEffect(() => {
    const loadData = async () => {
      if (!token) return;
      try {
        const res = await reportApi.getFullReport(token);
        if (res.success && res.data) {
          setOverview(res.data.overview);
          setRevenueByType(res.data.revenueByType);
          setOccupancyByResource(res.data.occupancyByResource);
          setMonthlyTrend(res.data.monthlyTrend);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
      </div>
    );
  }

  const statCards = overview
    ? [
        {
          label: '本月收入',
          value: `¥${overview.monthlyRevenue.toLocaleString()}`,
          icon: DollarSign,
          color: 'from-amber-400 to-orange-500',
          bg: 'bg-amber-50',
          iconColor: 'text-amber-600',
        },
        {
          label: '整体出租率',
          value: `${overview.occupancyRate}%`,
          icon: Building2,
          color: 'from-green-400 to-emerald-500',
          bg: 'bg-green-50',
          iconColor: 'text-green-600',
        },
        {
          label: '预订总数',
          value: overview.totalBookings,
          icon: CalendarCheck,
          color: 'from-blue-400 to-indigo-500',
          bg: 'bg-blue-50',
          iconColor: 'text-blue-600',
        },
        {
          label: '活跃用户',
          value: overview.activeUsers,
          icon: Users,
          color: 'from-purple-400 to-pink-500',
          bg: 'bg-purple-50',
          iconColor: 'text-purple-600',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">数据报表</h1>
        <p className="text-slate-500 mt-1">查看空间运营数据和分析报表</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 ${card.bg} rounded-xl flex items-center justify-center`}>
                <card.icon className={`w-6 h-6 ${card.iconColor}`} />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{card.value}</p>
            <p className="text-slate-500 text-sm mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 className="w-5 h-5 text-slate-600" />
            <h3 className="font-semibold text-slate-900">月度收入趋势</h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => [`¥${value.toLocaleString()}`, '收入']}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0f172a"
                  strokeWidth={3}
                  dot={{ fill: '#0f172a', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#f59e0b' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <div className="flex items-center gap-2 mb-6">
            <DollarSign className="w-5 h-5 text-slate-600" />
            <h3 className="font-semibold text-slate-900">收入构成</h3>
          </div>
          <div className="h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={revenueByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="amount"
                  nameKey="type"
                  label={({ type, percent }) =>
                    `${type} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={{ stroke: '#94a3b8' }}
                >
                  {revenueByType.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`¥${value.toLocaleString()}`, '收入']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200">
        <div className="flex items-center gap-2 mb-6">
          <Building2 className="w-5 h-5 text-slate-600" />
          <h3 className="font-semibold text-slate-900">各资源出租率</h3>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={occupancyByResource} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" stroke="#64748b" fontSize={12} unit="%" />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#64748b"
                fontSize={12}
                width={120}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, '出租率']}
              />
              <Bar dataKey="rate" radius={[0, 6, 6, 0]}>
                {occupancyByResource.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.rate >= 80 ? '#10b981' : entry.rate >= 50 ? '#f59e0b' : '#ef4444'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-gradient-to-r from-slate-900 to-slate-700 rounded-2xl p-6 text-white">
        <h3 className="font-semibold text-lg mb-4">运营建议</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <p className="text-amber-400 font-medium mb-1">💡 定价建议</p>
            <p className="text-slate-300 text-sm">
              工位出租率较高，建议适当提高月租价格或增加更多工位资源。
            </p>
          </div>
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <p className="text-green-400 font-medium mb-1">📈 增长机会</p>
            <p className="text-slate-300 text-sm">
              会议室使用率偏低，可推出限时优惠套餐吸引更多客户使用。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
