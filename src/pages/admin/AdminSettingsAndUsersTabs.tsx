import { useState } from 'react';
import {
  Calendar,
  Check,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  Mail,
  Music,
  Newspaper,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AdminOverviewData, AdminRole, AdminUser } from '../../types/school.ts';
import { formatPersianDate, toPersianDigits, uploadAdminFile } from '../../utils/formatters.ts';

interface TabProps {
  token: string;
  data: AdminOverviewData;
  currentUser: AdminUser;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

// ==================== DASHBOARD OVERVIEW ====================
export function AdminOverviewTab({ data }: { data: AdminOverviewData }) {
  const kpis = [
    { label: 'تعداد اخبار', value: data.stats.newsCount, icon: Newspaper },
    { label: 'دبیران و کادر', value: data.stats.teachersCount, icon: Users },
    { label: 'کلاس‌های ثبت‌شده', value: data.stats.classesCount, icon: GraduationCap },
    { label: 'تصاویر گالری', value: data.stats.galleryCount, icon: ImageIcon },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
                <p className="text-2xl font-extrabold text-[#0B192C] mt-1 tabular-nums">
                  {toPersianDigits(kpi.value)}
                </p>
              </div>
              <div className="w-11 h-11 rounded-lg bg-slate-100 text-[#0B192C] flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#1E40AF]" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0B192C]">آخرین فعالیت‌های مدیریتی (گزارش رویدادها)</h2>
          <span className="text-xs text-slate-500 tabular-nums">
            پیام‌های خوانده‌نشده: {toPersianDigits(data.stats.unreadMessages)}
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {data.logs.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 text-center">هنوز فعالیتی ثبت نشده است.</p>
          ) : (
            data.logs.map((log) => (
              <div key={log.id} className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-[#0B192C]">{log.username}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono text-[#1E40AF]">{log.action}</span>
                  <span className="text-slate-600">{log.details}</span>
                </div>
                <span className="text-slate-400 tabular-nums shrink-0">{formatPersianDate(log.created_at)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ==================== CALENDAR, FAQ & MESSAGES ====================
export function AdminEngagementTab({ token, data, onRefresh, onNotify }: TabProps) {
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('');
  const [evCat, setEvCat] = useState('آموزشی');
  const [evScope, setEvScope] = useState('همه پایه‌ها');
  const [evDesc, setEvDesc] = useState('');

  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: evTitle,
        event_date: evDate,
        category: evCat,
        grade_scope: evScope,
        description: evDesc,
      }),
    });
    if (res.ok) {
      onNotify('رویداد تقویم ثبت شد.');
      setEvTitle('');
      setEvDate('');
      setEvDesc('');
      await onRefresh();
    }
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ question: faqQ, answer: faqA }),
    });
    if (res.ok) {
      onNotify('سؤال متداول اضافه شد.');
      setFaqQ('');
      setFaqA('');
      await onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      {/* Inbox Messages */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
          <Mail className="w-5 h-5 text-[#1E40AF]" />
          <h2 className="text-base font-bold text-[#0B192C]">
            پیام‌های دریافتی از فرم تماس با ما ({toPersianDigits(data.messages.length)})
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {data.messages.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 text-center">پیامی دریافت نشده است.</p>
          ) : (
            data.messages.map((m) => (
              <div key={m.id} className={`p-5 space-y-2 ${m.is_read === 0 ? 'bg-amber-50/40' : ''}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-600">
                    <span className="font-bold text-[#0B192C] text-sm">{m.sender_name}</span>
                    {m.sender_phone && <span className="mr-2 tabular-nums">({m.sender_phone})</span>}
                    {m.sender_email && <span className="mr-2 font-mono">{m.sender_email}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    {m.is_read === 0 && (
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/messages/${m.id}/read`, {
                            method: 'PATCH',
                            headers: { Authorization: `Bearer ${token}` },
                          });
                          await onRefresh();
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>خوانده شد</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/messages/${m.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        onNotify('پیام حذف شد.');
                        await onRefresh();
                      }}
                      className="p-1.5 rounded border border-red-200 text-red-700 cursor-pointer"
                      aria-label="حذف پیام"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-bold text-[#1E40AF]">موضوع: {m.subject}</p>
                <p className="text-sm text-slate-700 leading-relaxed">{m.message}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Calendar Events */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C] flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#C89B3C]" />
          <span>تقویم مناسبت‌ها و برنامه‌ها</span>
        </h2>
        <form onSubmit={addEvent} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="عنوان رویداد"
            value={evTitle}
            onChange={(e) => setEvTitle(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <input
            type="text"
            required
            placeholder="تاریخ (مثلاً: ۱۴۰۵/۱۱/۲۰)"
            value={evDate}
            onChange={(e) => setEvDate(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <input
            type="text"
            placeholder="مخاطب (همه پایه‌ها)"
            value={evScope}
            onChange={(e) => setEvScope(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B192C] text-white text-xs font-bold cursor-pointer">
            افزودن به تقویم
          </button>
        </form>
        <div className="divide-y divide-slate-100">
          {data.calendar.map((ev) => (
            <div key={ev.id} className="py-2.5 flex items-center justify-between text-xs">
              <span>
                <strong className="text-[#0B192C]">{ev.title}</strong> · {ev.event_date}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/calendar/${ev.id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  await onRefresh();
                }}
                className="text-red-700 cursor-pointer"
              >
                حذف
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C] flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#1E40AF]" />
          <span>سؤالات متداول</span>
        </h2>
        <form onSubmit={addFaq} className="space-y-3">
          <input
            type="text"
            required
            placeholder="پرسش"
            value={faqQ}
            onChange={(e) => setFaqQ(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <textarea
            rows={2}
            required
            placeholder="پاسخ"
            value={faqA}
            onChange={(e) => setFaqA(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#0B192C] text-white text-xs font-bold cursor-pointer">
            ثبت پرسش و پاسخ
          </button>
        </form>
        <div className="divide-y divide-slate-100">
          {data.faqs.map((f) => (
            <div key={f.id} className="py-2.5 flex items-center justify-between text-xs gap-4">
              <span className="font-semibold text-[#0B192C]">{f.question}</span>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/faqs/${f.id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  await onRefresh();
                }}
                className="text-red-700 shrink-0 cursor-pointer"
              >
                حذف
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== SITE SETTINGS ====================
export function AdminSettingsTab({ token, data, onRefresh, onNotify }: TabProps) {
  const [form, setForm] = useState(data.settings);
  const [saving, setSaving] = useState(false);

  const updateField = <K extends keyof typeof form>(key: K, val: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...form,
          bg_music_enabled: form.bg_music_enabled === 1,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'خطا در ذخیره تنظیمات');
      onNotify('تنظیمات سایت و اطلاعات مدرسه ذخیره شد.');
      await onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'خطا', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Identity & Logo */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C] border-b border-slate-100 pb-3">
          هویت، نام، شعار و لوگو
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">نام مدرسه</label>
            <input
              type="text"
              value={form.school_name}
              onChange={(e) => updateField('school_name', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">شعار مدرسه</label>
            <input
              type="text"
              value={form.motto}
              onChange={(e) => updateField('motto', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">زیرعنوان مدرسه</label>
            <input
              type="text"
              value={form.school_subtitle}
              onChange={(e) => updateField('school_subtitle', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">لوگوی مدرسه (آپلود یا نشانی)</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={form.logo_url}
                onChange={(e) => updateField('logo_url', e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <label className="px-3 py-2 rounded-lg bg-slate-100 text-xs font-medium cursor-pointer shrink-0">
                آپلود لوگو
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const up = await uploadAdminFile(token, f);
                      updateField('logo_url', up.url);
                      onNotify('لوگو بارگذاری شد.');
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">تصویر اصلی صفحه اول</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={form.hero_image}
                onChange={(e) => updateField('hero_image', e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <label className="px-3 py-2 rounded-lg bg-slate-100 text-xs font-medium cursor-pointer shrink-0">
                آپلود تصویر
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const up = await uploadAdminFile(token, f);
                      updateField('hero_image', up.url);
                      onNotify('تصویر بخش اول بارگذاری شد.');
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Homepage & Principal Content */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C] border-b border-slate-100 pb-3">
          محتوای صفحه اصلی، پیام مدیریت و تاریخچه
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">تیتر اصلی بنر (Hero)</label>
            <input
              type="text"
              value={form.hero_title}
              onChange={(e) => updateField('hero_title', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">توضیح بنر</label>
            <input
              type="text"
              value={form.hero_subtitle}
              onChange={(e) => updateField('hero_subtitle', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">معرفی کوتاه مدرسه</label>
          <textarea
            rows={2}
            value={form.intro_text}
            onChange={(e) => updateField('intro_text', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">نام مدیر مدرسه</label>
            <input
              type="text"
              value={form.principal_name}
              onChange={(e) => updateField('principal_name', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">عنوان سمت مدیریت</label>
            <input
              type="text"
              value={form.principal_title}
              onChange={(e) => updateField('principal_title', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">متن پیام مدیریت</label>
          <textarea
            rows={3}
            value={form.principal_message}
            onChange={(e) => updateField('principal_message', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">تاریخچه تأسیس مدرسه</label>
          <textarea
            rows={3}
            value={form.history_text}
            onChange={(e) => updateField('history_text', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">چشم‌انداز مدرسه</label>
            <textarea
              rows={2}
              value={form.vision_text}
              onChange={(e) => updateField('vision_text', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">مأموریت مدرسه</label>
            <textarea
              rows={2}
              value={form.mission_text}
              onChange={(e) => updateField('mission_text', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Contact, Map & Social */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C] border-b border-slate-100 pb-3">
          اطلاعات تماس، نقشه و شبکه‌های اجتماعی
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">نشانی دقیق مدرسه</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">تلفن تماس</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">ایمیل رسمی</label>
            <input
              type="email"
              dir="ltr"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-left"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">ساعات پاسخ‌گویی</label>
            <input
              type="text"
              value={form.office_hours}
              onChange={(e) => updateField('office_hours', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">عرض جغرافیایی (Lat)</label>
            <input
              type="text"
              dir="ltr"
              value={form.map_lat}
              onChange={(e) => updateField('map_lat', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">طول جغرافیایی (Lng)</label>
            <input
              type="text"
              dir="ltr"
              value={form.map_lng}
              onChange={(e) => updateField('map_lng', e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">برچسب روی نقشه</label>
            <input
              type="text"
              value={form.map_label}
              onChange={(e) => updateField('map_label', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="url"
            dir="ltr"
            placeholder="لینک شبکه شاد"
            value={form.social_shad}
            onChange={(e) => updateField('social_shad', e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
          />
          <input
            type="url"
            dir="ltr"
            placeholder="لینک ایتا"
            value={form.social_eitaa}
            onChange={(e) => updateField('social_eitaa', e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
          />
          <input
            type="url"
            dir="ltr"
            placeholder="لینک بله"
            value={form.social_bale}
            onChange={(e) => updateField('social_bale', e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
          />
          <input
            type="url"
            dir="ltr"
            placeholder="لینک اینستاگرام"
            value={form.social_instagram}
            onChange={(e) => updateField('social_instagram', e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
          />
        </div>
      </div>

      {/* Background Music Settings */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C] border-b border-slate-100 pb-3 flex items-center gap-2">
          <Music className="w-5 h-5 text-[#C89B3C]" />
          <span>تنظیمات موسیقی پس‌زمینه سایت</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">عنوان قطعه موسیقی</label>
            <input
              type="text"
              value={form.bg_music_title}
              onChange={(e) => updateField('bg_music_title', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">فایل صوتی (MP3 / WAV / OGG)</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={form.bg_music_url}
                onChange={(e) => updateField('bg_music_url', e.target.value)}
                placeholder="خالی = آوای پیش‌فرض"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <label className="px-3 py-2 rounded-lg bg-slate-100 text-xs font-medium cursor-pointer shrink-0 inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>آپلود</span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const up = await uploadAdminFile(token, f);
                      updateField('bg_music_url', up.url);
                      onNotify('فایل موسیقی بارگذاری شد.');
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.bg_music_enabled === 1}
            onChange={(e) => updateField('bg_music_enabled', e.target.checked ? 1 : 0)}
          />
          <span>نمایش دکمه پخش موسیقی در صفحات عمومی سایت (پخش فقط با کلیک کاربر)</span>
        </label>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] text-white text-sm font-bold cursor-pointer"
        >
          {saving ? 'در حال ذخیره...' : 'ذخیره تمامی تنظیمات سایت'}
        </button>
      </div>
    </form>
  );
}

// ==================== USERS & SECURITY ====================
export function AdminUsersTab({ token, data, currentUser, onRefresh, onNotify }: TabProps) {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<AdminRole>('editor');
  const [password, setPassword] = useState('');

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ username, full_name: fullName, role, password }),
    });
    const json = await res.json();
    if (res.ok) {
      onNotify('حساب کاربری جدید ایجاد شد.');
      setUsername('');
      setFullName('');
      setPassword('');
      await onRefresh();
    } else {
      onNotify(json.error || 'خطا در ایجاد کاربر', true);
    }
  };

  const changeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ currentPassword: currPass, newPassword: newPass }),
    });
    const json = await res.json();
    if (res.ok) {
      onNotify(json.message || 'رمز عبور تغییر یافت.');
      setCurrPass('');
      setNewPass('');
    } else {
      onNotify(json.error || 'تغییر رمز عبور ناموفق بود.', true);
    }
  };

  const roleTitle = (r: AdminRole) => {
    if (r === 'super_admin') return 'مدیر ارشد';
    if (r === 'academic_manager') return 'معاون / مسئول آموزشی';
    return 'ویرایشگر اخبار و محتوا';
  };

  return (
    <div className="space-y-8">
      {/* Change own password */}
      <form onSubmit={changeOwnPassword} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C] flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#C89B3C]" />
          <span>تغییر رمز عبور حساب فعلی ({currentUser.full_name})</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">رمز عبور فعلی</label>
            <input
              type="password"
              required
              dir="ltr"
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">رمز عبور جدید (حداقل ۸ کاراکتر)</label>
            <input
              type="password"
              required
              dir="ltr"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B192C] text-white text-xs font-bold cursor-pointer">
            به‌روزرسانی رمز عبور
          </button>
        </div>
      </form>

      {/* Super Admin User Management */}
      {currentUser.role === 'super_admin' && (
        <>
          <form onSubmit={createUser} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0B192C] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#1E40AF]" />
              <span>ایجاد حساب مدیر یا همکار جدید</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="text"
                required
                dir="ltr"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono text-left"
              />
              <input
                type="text"
                required
                placeholder="نام و نام خانوادگی"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="editor">ویرایشگر اخبار و گالری</option>
                <option value="academic_manager">مسئول دبیران و کلاس‌ها</option>
                <option value="super_admin">مدیر ارشد</option>
              </select>
              <input
                type="password"
                required
                dir="ltr"
                placeholder="رمز عبور (حداقل ۸ کاراکتر)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg text-left"
              />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B192C] text-white text-xs font-bold cursor-pointer">
                ایجاد حساب کاربری
              </button>
            </div>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2 text-sm font-bold text-[#0B192C]">
              <Shield className="w-4 h-4 text-[#C89B3C]" />
              <span>فهرست کاربران پنل مدیریت</span>
            </div>
            <div className="divide-y divide-slate-100">
              {data.users.map((u) => (
                <div key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="text-sm font-bold text-[#0B192C]">{u.full_name}</p>
                    <p className="text-slate-500 font-mono">
                      @{u.username} · {roleTitle(u.role)}
                    </p>
                  </div>
                  {u.id !== currentUser.id && (
                    <div className="flex items-center gap-2">
                      <select
                        value={u.role}
                        onChange={async (e) => {
                          await fetch(`/api/admin/users/${u.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                            body: JSON.stringify({ role: e.target.value }),
                          });
                          onNotify('سطح دسترسی تغییر یافت.');
                          await onRefresh();
                        }}
                        className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="editor">ویرایشگر</option>
                        <option value="academic_manager">مسئول آموزشی</option>
                        <option value="super_admin">مدیر ارشد</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/users/${u.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                            body: JSON.stringify({ is_active: u.is_active !== 1 }),
                          });
                          onNotify(u.is_active === 1 ? 'کاربر غیرفعال شد.' : 'کاربر فعال شد.');
                          await onRefresh();
                        }}
                        className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${
                          u.is_active === 1
                            ? 'border-red-200 text-red-700'
                            : 'border-emerald-200 text-emerald-700'
                        }`}
                      >
                        {u.is_active === 1 ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
