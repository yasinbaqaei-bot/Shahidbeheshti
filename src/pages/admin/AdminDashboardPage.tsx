import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Settings,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import type { AdminOverviewData, AdminUser } from '../../types/school.ts';
import { SchoolCrest } from '../../components/SchoolCrest.tsx';
import { AdminAuthGate } from './AdminAuthGate.tsx';
import {
  AdminClassesTab,
  AdminFacilitiesAndHonorsTab,
  AdminGalleryTab,
  AdminNewsTab,
  AdminTeachersTab,
} from './AdminContentTabs.tsx';
import {
  AdminEngagementTab,
  AdminOverviewTab,
  AdminSettingsTab,
  AdminUsersTab,
} from './AdminSettingsAndUsersTabs.tsx';

type AdminTab =
  | 'dashboard'
  | 'news'
  | 'teachers'
  | 'classes'
  | 'facilities'
  | 'honors'
  | 'gallery'
  | 'engagement'
  | 'settings'
  | 'users';

interface AdminDashboardPageProps {
  schoolName: string;
  logoUrl: string;
  onPublicRefresh: () => Promise<void>;
  onNavigatePublic: (path: string) => void;
}

export function AdminDashboardPage({
  schoolName,
  logoUrl,
  onPublicRefresh,
  onNavigatePublic,
}: AdminDashboardPageProps) {
  // Keep auth token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(null);

  const notify = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/status');
        const json = await res.json();
        if (active) {
          setSetupRequired(Boolean(json.setupRequired));
        }
      } finally {
        if (active) setCheckingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const fetchOverview = useCallback(
    async (activeToken: string) => {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setUser(null);
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as AdminOverviewData;
        setOverview(json);
      }
    },
    []
  );

  const handleRefresh = useCallback(async () => {
    if (!token) return;
    await fetchOverview(token);
    await onPublicRefresh();
  }, [token, fetchOverview, onPublicRefresh]);

  const handleAuthenticated = async (newToken: string, loggedUser: AdminUser) => {
    setToken(newToken);
    setUser(loggedUser);
    setSetupRequired(false);
    await fetchOverview(newToken);
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
    setUser(null);
    setOverview(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-sm text-slate-600">
        در حال بررسی وضعیت دسترسی...
      </div>
    );
  }

  if (!token || !user) {
    return (
      <AdminAuthGate
        schoolName={schoolName}
        logoUrl={logoUrl}
        setupRequired={setupRequired}
        onAuthenticated={handleAuthenticated}
        onBackToSite={() => onNavigatePublic('/')}
      />
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'داشبورد آمار', icon: LayoutDashboard },
    { id: 'news', label: 'اخبار و اطلاعیه‌ها', icon: Newspaper },
    { id: 'teachers', label: 'دبیران و کادر', icon: Users },
    { id: 'classes', label: 'کلاس‌ها و فایل‌ها', icon: GraduationCap },
    { id: 'facilities', label: 'امکانات مدرسه', icon: Building2 },
    { id: 'honors', label: 'افتخارات و دستاوردها', icon: Trophy },
    { id: 'gallery', label: 'گالری تصاویر', icon: ImageIcon },
    { id: 'engagement', label: 'پیام‌ها، تقویم و FAQ', icon: Calendar },
    { id: 'settings', label: 'تنظیمات سایت و موسیقی', icon: Settings },
    { id: 'users', label: 'کاربران و امنیت', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-68 bg-[#0B192C] text-slate-200 flex flex-col justify-between shrink-0">
        <div className="p-5 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <SchoolCrest logoUrl={logoUrl} schoolName={schoolName} className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">پنل مدیریت</p>
              <p className="text-[11px] text-amber-300 truncate">{user.full_name}</p>
            </div>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-right transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1E3A8A] text-white font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 text-amber-300" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <button
            type="button"
            onClick={() => onNavigatePublic('/')}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>مشاهده وب‌سایت عمومی</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-red-950/60 hover:bg-red-900/80 border border-red-900/60 text-xs text-red-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج امن از حساب</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs text-slate-500">{schoolName}</p>
            <h1 className="text-xl font-extrabold text-[#0B192C]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          {toast && (
            <div
              className={`px-4 py-2 rounded-lg border text-xs font-semibold ${
                toast.isError
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {toast.text}
            </div>
          )}
        </div>

        {!overview ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            در حال بارگذاری اطلاعات پنل...
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && <AdminOverviewTab data={overview} />}
            {activeTab === 'news' && (
              <AdminNewsTab token={token} data={overview} onRefresh={handleRefresh} onNotify={notify} />
            )}
            {activeTab === 'teachers' && (
              <AdminTeachersTab token={token} data={overview} onRefresh={handleRefresh} onNotify={notify} />
            )}
            {activeTab === 'classes' && (
              <AdminClassesTab token={token} data={overview} onRefresh={handleRefresh} onNotify={notify} />
            )}
            {activeTab === 'facilities' && (
              <AdminFacilitiesAndHonorsTab
                mode="facilities"
                token={token}
                data={overview}
                onRefresh={handleRefresh}
                onNotify={notify}
              />
            )}
            {activeTab === 'honors' && (
              <AdminFacilitiesAndHonorsTab
                mode="honors"
                token={token}
                data={overview}
                onRefresh={handleRefresh}
                onNotify={notify}
              />
            )}
            {activeTab === 'gallery' && (
              <AdminGalleryTab token={token} data={overview} onRefresh={handleRefresh} onNotify={notify} />
            )}
            {activeTab === 'engagement' && (
              <AdminEngagementTab
                token={token}
                data={overview}
                currentUser={user}
                onRefresh={handleRefresh}
                onNotify={notify}
              />
            )}
            {activeTab === 'settings' && (
              <AdminSettingsTab
                token={token}
                data={overview}
                currentUser={user}
                onRefresh={handleRefresh}
                onNotify={notify}
              />
            )}
            {activeTab === 'users' && (
              <AdminUsersTab
                token={token}
                data={overview}
                currentUser={user}
                onRefresh={handleRefresh}
                onNotify={notify}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
