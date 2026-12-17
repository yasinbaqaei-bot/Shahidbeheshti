import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { SiteSettings } from '../types/school.ts';
import { SchoolCrest } from './SchoolCrest.tsx';

interface SiteHeaderProps {
  settings: SiteSettings;
  currentPath: string;
  onNavigate: (path: string) => void;
}

const PRIMARY_NAV = [
  { label: 'صفحه اصلی', path: '/' },
  { label: 'معرفی و کادر', path: '/about' },
  { label: 'کلاس‌ها و امکانات', path: '/classes' },
  { label: 'اخبار و گالری', path: '/news' },
  { label: 'تماس با ما', path: '/contact' },
];

const MOBILE_LINKS = [
  { label: 'صفحه اصلی', path: '/' },
  { label: 'معرفی مدرسه', path: '/about' },
  { label: 'دبیران و کادر آموزشی', path: '/teachers' },
  { label: 'کلاس‌ها (هفتم، هشتم، نهم)', path: '/classes' },
  { label: 'امکانات مدرسه', path: '/facilities' },
  { label: 'افتخارات و دستاوردها', path: '/honors' },
  { label: 'اخبار و اطلاعیه‌ها', path: '/news' },
  { label: 'گالری تصاویر و ویدئوها', path: '/gallery' },
  { label: 'تقویم برنامه‌ها', path: '/calendar' },
  { label: 'سؤالات متداول', path: '/faq' },
  { label: 'تماس با ما', path: '/contact' },
];

export function SiteHeader({ settings, currentPath, onNavigate }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    if (path === '/about') return currentPath === '/about' || currentPath === '/teachers';
    if (path === '/classes') return currentPath.startsWith('/classes') || currentPath === '/facilities' || currentPath === '/honors';
    if (path === '/news') return currentPath.startsWith('/news') || currentPath === '/gallery' || currentPath === '/calendar';
    return currentPath === path;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
            setMobileOpen(false);
          }}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 text-[#0B192C] font-bold text-base sm:text-lg tracking-tight focus-visible:outline-2 focus-visible:outline-[#1E40AF] rounded-md"
        >
          <SchoolCrest logoUrl={settings.logo_url} schoolName={settings.school_name} className="w-9 h-9 shrink-0" />
          <span className="truncate max-w-[200px] sm:max-w-none">{settings.school_name}</span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="منوی اصلی">
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active ? 'text-[#0B192C] font-semibold' : 'text-slate-600 hover:text-[#1E40AF]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#C89B3C] rounded-full" aria-hidden="true" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
              setMobileOpen(false);
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0B192C] hover:bg-[#1E3A8A] rounded-lg transition-colors duration-200 whitespace-nowrap shrink-0"
          >
            پنل مدیریت
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
          {MOBILE_LINKS.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
                setMobileOpen(false);
              }}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentPath === item.path
                  ? 'bg-slate-100 text-[#0B192C] font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-slate-100">
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
                setMobileOpen(false);
              }}
              className="block w-full text-center px-4 py-2.5 rounded-lg bg-[#0B192C] text-white text-sm font-semibold"
            >
              ورود به پنل مدیریت
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
