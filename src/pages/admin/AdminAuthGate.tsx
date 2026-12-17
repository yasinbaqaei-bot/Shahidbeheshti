import { useState } from 'react';
import { ArrowRight, KeyRound, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import type { AdminUser } from '../../types/school.ts';
import { SchoolCrest } from '../../components/SchoolCrest.tsx';

interface AdminAuthGateProps {
  schoolName: string;
  logoUrl: string;
  setupRequired: boolean;
  onAuthenticated: (token: string, user: AdminUser) => void;
  onBackToSite: () => void;
}

export function AdminAuthGate({
  schoolName,
  logoUrl,
  setupRequired,
  onAuthenticated,
  onBackToSite,
}: AdminAuthGateProps) {
  const [username, setUsername] = useState(setupRequired ? 'admin' : '');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (setupRequired) {
      if (password.length < 8) {
        setError('رمز عبور باید حداقل ۸ کاراکتر باشد.');
        return;
      }
      if (password !== confirmPassword) {
        setError('رمز عبور و تکرار آن یکسان نیستند.');
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = setupRequired ? '/api/auth/setup' : '/api/auth/login';
      const body = setupRequired
        ? { username: username.trim(), full_name: fullName.trim(), password }
        : { username: username.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'ورود ناموفق بود.');
        return;
      }
      onAuthenticated(json.token, json.user);
    } catch {
      setError('خطا در برقراری ارتباط با سرور.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-[#0B192C] text-white p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SchoolCrest logoUrl={logoUrl} schoolName={schoolName} className="w-10 h-10" />
              <div>
                <h1 className="text-base font-bold">{schoolName}</h1>
                <p className="text-xs text-amber-300">سامانه اختصاصی مدیریت محتوا</p>
              </div>
            </div>
            <ShieldCheck className="w-6 h-6 text-amber-300 shrink-0" />
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          {setupRequired ? (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-xs text-amber-900 leading-relaxed">
              <strong>راه‌اندازی نخستین حساب مدیر ارشد:</strong> هنوز حساب مدیری در پایگاه داده ایجاد نشده است. نام کاربری و رمز عبور دلخواه خود را برای مدیریت وب‌سایت تعیین کنید.
            </div>
          ) : (
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#0B192C]">ورود مدیران و کادر مجاز</h2>
              <p className="text-xs text-slate-500">لطفاً نام کاربری و رمز عبور خود را وارد نمایید.</p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                نام کاربری (انگلیسی)
              </label>
              <input
                type="text"
                required
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF] text-left font-mono"
              />
            </div>

            {setupRequired && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">نام و نام خانوادگی</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="نام مدیر ارشد مدرسه"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">رمز عبور</label>
              <input
                type="password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF] text-left"
              />
            </div>

            {setupRequired && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">تکرار رمز عبور</label>
                <input
                  type="password"
                  required
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF] text-left"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              {setupRequired ? <UserPlus className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>
                {loading
                  ? 'در حال بررسی...'
                  : setupRequired
                    ? 'ثبت حساب مدیر ارشد و ورود'
                    : 'ورود به پنل مدیریت'}
              </span>
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0B192C] font-medium cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>بازگشت به وب‌سایت مدرسه</span>
            </button>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <KeyRound className="w-3.5 h-3.5" />
              <span>احراز هویت امن</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
