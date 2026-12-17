import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import type { SiteSettings } from '../types/school.ts';
import { SchoolCrest } from './SchoolCrest.tsx';

interface SiteFooterProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export function SiteFooter({ settings, onNavigate }: SiteFooterProps) {
  const linkClick = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialItems = [
    { label: 'شبکه شاد', url: settings.social_shad },
    { label: 'پیام‌رسان ایتا', url: settings.social_eitaa },
    { label: 'پیام‌رسان بله', url: settings.social_bale },
    { label: 'اینستاگرام رسمی', url: settings.social_instagram },
  ].filter((item) => item.url && item.url.trim().length > 0);

  return (
    <footer className="bg-[#0B192C] text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <SchoolCrest logoUrl={settings.logo_url} schoolName={settings.school_name} className="w-10 h-10 shrink-0" />
              <div>
                <h2 className="text-base font-bold text-white">{settings.school_name}</h2>
                <p className="text-xs text-amber-300 font-medium mt-0.5">{settings.motto}</p>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              {settings.school_subtitle}
            </p>
            {socialItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {socialItems.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-amber-300 hover:text-white underline underline-offset-4 transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">بخش‌های مدرسه</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/about" onClick={linkClick('/about')} className="hover:text-amber-300 transition-colors">
                  معرفی و تاریخچه مدرسه
                </a>
              </li>
              <li>
                <a href="/teachers" onClick={linkClick('/teachers')} className="hover:text-amber-300 transition-colors">
                  دبیران و کادر اجرایی
                </a>
              </li>
              <li>
                <a href="/facilities" onClick={linkClick('/facilities')} className="hover:text-amber-300 transition-colors">
                  امکانات و فضاهای آموزشی
                </a>
              </li>
              <li>
                <a href="/honors" onClick={linkClick('/honors')} className="hover:text-amber-300 transition-colors">
                  افتخارات و دستاوردها
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Education & Media */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">آموزش و اطلاع‌رسانی</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/classes/7" onClick={linkClick('/classes/7')} className="hover:text-amber-300 transition-colors">
                  کلاس‌های پایه هفتم
                </a>
              </li>
              <li>
                <a href="/classes/8" onClick={linkClick('/classes/8')} className="hover:text-amber-300 transition-colors">
                  کلاس‌های پایه هشتم
                </a>
              </li>
              <li>
                <a href="/classes/9" onClick={linkClick('/classes/9')} className="hover:text-amber-300 transition-colors">
                  کلاس‌های پایه نهم
                </a>
              </li>
              <li>
                <a href="/news" onClick={linkClick('/news')} className="hover:text-amber-300 transition-colors">
                  اخبار و اطلاعیه‌ها
                </a>
              </li>
              <li>
                <a href="/gallery" onClick={linkClick('/gallery')} className="hover:text-amber-300 transition-colors">
                  گالری تصاویر و ویدئوها
                </a>
              </li>
              <li>
                <a href="/calendar" onClick={linkClick('/calendar')} className="hover:text-amber-300 transition-colors">
                  تقویم مناسبت‌ها و امتحانات
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div className="space-y-3 text-sm">
            <h3 className="text-sm font-semibold text-white mb-4">اطلاعات تماس و نشانی</h3>
            <div className="flex items-start gap-2.5 text-slate-300">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
              <span className="leading-relaxed">{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="tabular-nums">{settings.phone}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-300">
              <Mail className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-mono text-xs">{settings.email}</span>
            </div>
            <div className="flex items-start gap-2.5 text-slate-300">
              <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
              <span>{settings.office_hours}</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            تمامی حقوق مادی و معنوی این وب‌سایت متعلق به {settings.school_name} است.
          </p>
          <div className="flex items-center gap-5">
            <a href="/faq" onClick={linkClick('/faq')} className="hover:text-white transition-colors">
              سؤالات متداول
            </a>
            <span aria-hidden="true">·</span>
            <a href="/privacy" onClick={linkClick('/privacy')} className="hover:text-white transition-colors">
              قوانین و حریم خصوصی
            </a>
            <span aria-hidden="true">·</span>
            <a href="/admin" onClick={linkClick('/admin')} className="hover:text-amber-300 transition-colors">
              پنل مدیریت
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
