import { useState } from 'react';
import { Calendar, CheckCircle2, ChevronDown, Clock, HelpCircle, Mail, MapPin, Phone, Send, Shield } from 'lucide-react';
import type { CalendarEvent, FaqItem, SiteSettings } from '../types/school.ts';
import { toPersianDigits } from '../utils/formatters.ts';

export function CalendarPage({ events }: { events: CalendarEvent[] }) {
  return (
    <div className="page-enter max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <p className="text-xs font-semibold text-[#1E40AF]">زمان‌بندی سال تحصیلی</p>
        <h1 className="text-3xl font-extrabold text-[#0B192C]">تقویم مناسبت‌ها و برنامه‌های مدرسه</h1>
        <p className="text-sm text-slate-600">
          تاریخ امتحانات، نشست‌های اولیا، جشنواره‌ها و برنامه‌های پرورشی دبیرستان شهید بهشتی ناحیه دو ری.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
          رویدادی در تقویم ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#1E40AF]">{ev.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>مخاطب: {ev.grade_scope}</span>
                </div>
                <h2 className="text-base font-bold text-[#0B192C]">{ev.title}</h2>
                {ev.description && <p className="text-sm text-slate-600 leading-relaxed">{ev.description}</p>}
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-[#0B192C] tabular-nums shrink-0 self-start sm:self-center">
                <Calendar className="w-4 h-4 text-[#C89B3C]" />
                <span>{toPersianDigits(ev.event_date)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function FaqPage({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);

  return (
    <div className="page-enter max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <p className="text-xs font-semibold text-[#1E40AF]">راهنمای اولیا و دانش‌آموزان</p>
        <h1 className="text-3xl font-extrabold text-[#0B192C]">سؤالات متداول</h1>
        <p className="text-sm text-slate-600">پاسخ به پرسش‌های پرتکرار درباره ثبت‌نام، برنامه‌های آموزشی و ارتباط با مدرسه.</p>
      </div>

      <div className="space-y-3">
        {faqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full px-6 py-4 text-right flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3">
                  <HelpCircle className="w-5 h-5 text-[#1E40AF] shrink-0" />
                  <span className="text-sm sm:text-base font-bold text-[#0B192C]">{item.question}</span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-2 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PrivacyPage({ settings }: { settings: SiteSettings }) {
  return (
    <div className="page-enter max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1E40AF]">
          <Shield className="w-4 h-4" />
          <span>حفظ امنیت و حریم خصوصی</span>
        </div>
        <h1 className="text-3xl font-extrabold text-[#0B192C]">قوانین، مقررات و حریم خصوصی پورتال</h1>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-7 sm:p-9 space-y-6 text-sm sm:text-base text-slate-700 leading-loose">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B192C]">۱. حفاظت از اطلاعات دانش‌آموزان و اولیا</h2>
          <p>
            پورتال رسمی {settings.school_name} متعهد به صیانت کامل از اطلاعات شخصی دانش‌آموزان، اولیای گرامی و دبیران است. در این وب‌سایت عمومی هیچ‌گونه اطلاعات محرمانه تحصیلی، پرونده انضباطی یا شماره تماس خصوصی افراد بدون مجوز منتشر نمی‌شود.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B192C]">۲. پیام‌های ارسالی در فرم تماس با ما</h2>
          <p>
            پیام‌هایی که از طریق فرم تماس با ما ارسال می‌شوند، صرفاً در سامانه داخلی مدرسه ذخیره شده و تنها برای مدیر و کادر مجاز دفتر مدرسه جهت پیگیری و پاسخ‌گویی قابل مشاهده است.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B192C]">۳. محتوای آموزشی و فایل‌های قابل دانلود</h2>
          <p>
            تمامی فایل‌های آموزشی، برنامه‌های هفتگی و اطلاعیه‌های بارگذاری‌شده توسط کادر آموزشی مدرسه بررسی و تأیید می‌شوند و استفاده از آن‌ها برای اهداف آموزشی دانش‌آموزان آزاد است.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#0B192C]">۴. امنیت سامانه مدیریت</h2>
          <p>
            دسترسی به پنل مدیریت وب‌سایت محدود به کاربران احراز هویت‌شده با سطوح دسترسی مشخص است و تمامی تغییرات مدیریتی در گزارش رویدادهای سامانه ثبت می‌گردد.
          </p>
        </section>
      </div>
    </div>
  );
}

export function ContactPage({ settings }: { settings: SiteSettings }) {
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mapZoom, setMapZoom] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_name: senderName,
          sender_phone: senderPhone,
          sender_email: senderEmail,
          subject,
          message,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: json.error || 'ارسال پیام ناموفق بود.' });
        return;
      }
      setFeedback({ type: 'success', text: json.message || 'پیام شما با موفقیت ارسال شد.' });
      setSenderName('');
      setSenderPhone('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setFeedback({ type: 'error', text: 'خطا در برقراری ارتباط با سرور.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="border-b border-slate-200 pb-6 space-y-2">
        <p className="text-xs font-semibold text-[#1E40AF]">ارتباط با مدرسه</p>
        <h1 className="text-3xl font-extrabold text-[#0B192C]">تماس با ما و نشانی دبیرستان</h1>
        <p className="text-sm text-slate-600">
          اطلاعات تماس، ساعات پاسخ‌گویی، نقشه موقعیت مدرسه و فرم ارسال پیام مستقیم به دفتر دبیرستان.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Details + Interactive Vector Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#0B192C]">اطلاعات رسمی تماس</h2>
            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0B192C]">نشانی مدرسه</p>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">{settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0B192C]">تلفن دفتر</p>
                  <p className="text-slate-600 mt-0.5 tabular-nums">{settings.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0B192C]">ایمیل رسمی</p>
                  <p className="text-slate-600 mt-0.5 font-mono text-xs">{settings.email}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0B192C]">ساعات پاسخ‌گویی</p>
                  <p className="text-slate-600 mt-0.5">{settings.office_hours}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Campus Location Vector Map */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-[#0B192C]">موقعیت مکانی روی نقشه</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.min(1.4, Number((z + 0.2).toFixed(1))))}
                  className="w-7 h-7 rounded border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  aria-label="بزرگنمایی نقشه"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setMapZoom((z) => Math.max(0.8, Number((z - 0.2).toFixed(1))))}
                  className="w-7 h-7 rounded border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  aria-label="کوچک‌نمایی نقشه"
                >
                  −
                </button>
              </div>
            </div>

            <div className="relative h-64 bg-[#EFF4FA] overflow-hidden flex items-center justify-center">
              <svg
                viewBox="0 0 400 240"
                className="w-full h-full transition-transform duration-200"
                style={{ transform: `scale(${mapZoom})` }}
                role="img"
                aria-label={settings.map_label || 'نقشه موقعیت دبیرستان شهید بهشتی ناحیه دو ری'}
              >
                <rect width="400" height="240" fill="#EDF2F7" />
                <path d="M0 60 H400 M0 125 H400 M0 185 H400" stroke="#CBD5E1" strokeWidth="8" />
                <path d="M90 0 V240 M205 0 V240 M315 0 V240" stroke="#CBD5E1" strokeWidth="8" />
                <path d="M0 125 H400" stroke="#94A3B8" strokeWidth="12" strokeDasharray="12 6" />
                <rect x="115" y="75" width="75" height="38" rx="6" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="1.5" />
                <circle cx="205" cy="125" r="24" fill="#1E40AF" fillOpacity="0.14" />
                <circle cx="205" cy="125" r="9" fill="#0B192C" stroke="#C89B3C" strokeWidth="3" />
                <text x="205" y="160" textAnchor="middle" fill="#0B192C" fontSize="11" fontWeight="bold">
                  {settings.map_label || 'دبیرستان شهید بهشتی · ناحیه دو ری'}
                </text>
              </svg>
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span className="font-mono tabular-nums" dir="ltr">
                {settings.map_lat}, {settings.map_lng}
              </span>
              <span>محدوده ناحیه ۲ شهر ری</span>
            </div>
          </div>
        </div>

        {/* Contact Message Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#0B192C] mb-2">ارسال پیام به دفتر مدرسه</h2>
          <p className="text-sm text-slate-600 mb-6">
            پیشنهاد، پرسش یا درخواست خود را ثبت نمایید تا همکاران اجرایی بررسی و پیگیری کنند.
          </p>

          {feedback && (
            <div
              className={`mb-6 p-4 rounded-lg border text-sm flex items-center gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {feedback.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">نام و نام خانوادگی *</label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="نام ولی یا دانش‌آموز"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">شماره تماس (اختیاری)</label>
                <input
                  type="tel"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="09..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">ایمیل (اختیاری)</label>
                <input
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="example@domain.ir"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">موضوع پیام *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="ثبت‌نام، امور آموزشی، پیشنهاد..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">متن پیام *</label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="متن پیام خود را بنویسید..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'در حال ارسال...' : 'ارسال پیام به دفتر مدرسه'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
