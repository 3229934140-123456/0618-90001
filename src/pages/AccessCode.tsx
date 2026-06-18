import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Clock,
  Building2,
  User,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { accessApi, bookingApi } from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import type { Booking, AccessQRCode } from '../../shared/types';

export default function AccessCode() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [qrData, setQrData] = useState<AccessQRCode | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState('');
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!bookingId || !token) return;

      try {
        const [bookingRes, qrRes] = await Promise.all([
          bookingApi.get(parseInt(bookingId), token),
          accessApi.getQRCode(parseInt(bookingId), token),
        ]);

        if (bookingRes.success && bookingRes.data) {
          setBooking(bookingRes.data);
        }
        if (qrRes.success && qrRes.data) {
          setQrData(qrRes.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [bookingId, token]);

  useEffect(() => {
    if (!qrData) return;

    const updateCountdown = () => {
      const now = new Date();
      const expires = new Date(qrData.expiresAt);
      const diff = expires.getTime() - now.getTime();

      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft('已过期');
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (days > 0) {
        setTimeLeft(`${days}天 ${hours}小时 ${minutes}分`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}小时 ${minutes}分 ${seconds}秒`);
      } else {
        setTimeLeft(`${minutes}分 ${seconds}秒`);
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [qrData]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full" />
      </div>
    );
  }

  if (!booking || !qrData) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">未找到预订信息</p>
        <button
          onClick={() => navigate('/my-bookings')}
          className="mt-4 text-amber-600 hover:text-amber-700"
        >
          返回我的预订
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <button
        onClick={() => navigate('/my-bookings')}
        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>返回我的预订</span>
      </button>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl">
        <div className="bg-gradient-to-br from-slate-900 to-slate-700 p-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <span className="text-slate-300 text-sm">门禁通行码</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">
            {booking.resourceName}
          </h1>
          <p className="text-slate-400 text-sm">
            {booking.userName}
          </p>
        </div>

        <div className="p-8 flex flex-col items-center">
          <div
            className={`relative p-6 rounded-2xl ${
              isExpired ? 'bg-red-50' : 'bg-white border-4 border-slate-100'
            }`}
          >
            {!isExpired && (
              <div className="absolute inset-0 rounded-2xl bg-amber-400/20 animate-pulse" />
            )}
            <div className="relative z-10 bg-white p-4 rounded-xl shadow-lg">
              <QRCodeSVG
                value={qrData.qrCodeData}
                size={200}
                level="H"
                includeMargin={false}
                fgColor={isExpired ? '#ef4444' : '#0f172a'}
              />
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500 mb-1">有效期剩余</p>
            <p
              className={`text-2xl font-bold ${
                isExpired ? 'text-red-500' : 'text-slate-900'
              }`}
            >
              {timeLeft}
            </p>
          </div>

          {isExpired && (
            <div className="mt-4 flex items-center gap-2 text-red-500">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-sm font-medium">二维码已过期，请重新预订</span>
            </div>
          )}
        </div>

        <div className="px-8 pb-8">
          <div className="bg-slate-50 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                资源名称
              </span>
              <span className="font-medium text-slate-900">
                {booking.resourceName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-2">
                <User className="w-4 h-4" />
                使用人
              </span>
              <span className="font-medium text-slate-900">
                {booking.userName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                开始时间
              </span>
              <span className="font-medium text-slate-900">
                {formatDate(booking.startDate)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                结束时间
              </span>
              <span className="font-medium text-slate-900">
                {formatDate(booking.endDate)}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 text-center mt-6">
            请将二维码对准门禁扫码设备，核验通过后即可进入
          </p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
        <h3 className="font-medium text-amber-800 mb-2">使用说明</h3>
        <ul className="text-sm text-amber-700 space-y-1">
          <li>• 此二维码具有时效性，过期后将无法使用</li>
          <li>• 请勿将二维码分享给他人使用</li>
          <li>• 如遇门禁问题，请联系前台工作人员</li>
        </ul>
      </div>
    </div>
  );
}
