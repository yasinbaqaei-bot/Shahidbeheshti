import { useCallback, useEffect, useState } from 'react';
import type { PublicBootstrapData } from './types/school.ts';
import { SiteHeader } from './components/SiteHeader.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { SectionRibbon } from './components/SectionRibbon.tsx';
import { QuickSearchModal } from './components/QuickSearchModal.tsx';
import { AmbientMusicPlayer } from './components/AmbientMusicPlayer.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage, TeachersPage } from './pages/AboutAndTeachersPages.tsx';
import { ClassesPage, FacilitiesPage, HonorsPage } from './pages/ClassesAndFacilitiesPages.tsx';
import { GalleryPage, NewsPage } from './pages/NewsAndGalleryPages.tsx';
import { CalendarPage, ContactPage, FaqPage, PrivacyPage } from './pages/InfoAndContactPages.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [data, setData] = useState<PublicBootstrapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInitial, setSearchInitial] = useState('');

  const loadPublicData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) throw new Error('خطا در بارگذاری اطلاعات مدرسه');
      const json = (await res.json()) as PublicBootstrapData;
      setData(json);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطای ارتباط با سرور');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update document title and canonical URL dynamically for SEO
  useEffect(() => {
    if (data?.settings?.school_name) {
      document.title = `${data.settings.school_name} | ${data.settings.motto}`;
    }
    const canonicalUrl = `${window.location.origin}${currentPath}`;
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;
  }, [data?.settings?.school_name, data?.settings?.motto, currentPath]);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-[#0B192C] text-amber-300 flex items-center justify-center font-bold">
          ب
        </div>
        <p className="text-sm font-medium text-slate-600">در حال بارگذاری پورتال دبیرستان شهید بهشتی ناحیه دو ری...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-base font-bold text-red-700">{error || 'خطا در دریافت اطلاعات'}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            loadPublicData();
          }}
          className="px-5 py-2.5 rounded-lg bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  // Dedicated Admin Portal Route (/admin)
  if (currentPath.startsWith('/admin')) {
    return (
      <AdminDashboardPage
        schoolName={data.settings.school_name}
        logoUrl={data.settings.logo_url}
        onPublicRefresh={loadPublicData}
        onNavigatePublic={navigate}
      />
    );
  }

  // Route matching for Public Website
  const renderPublicPage = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <HomePage
          data={data}
          onNavigate={navigate}
          onOpenSearch={(q = '') => {
            setSearchInitial(q);
            setSearchOpen(true);
          }}
        />
      );
    }
    if (currentPath === '/about') {
      return <AboutPage data={data} onNavigate={navigate} />;
    }
    if (currentPath === '/teachers') {
      return <TeachersPage teachers={data.teachers} />;
    }
    if (currentPath === '/classes' || currentPath.startsWith('/classes/')) {
      const gradeMatch = currentPath.match(/^\/classes\/(7|8|9)$/);
      const gradeNum = (gradeMatch ? Number(gradeMatch[1]) : 7) as 7 | 8 | 9;
      return (
        <ClassesPage
          classes={data.classes}
          resources={data.resources}
          selectedGrade={gradeNum}
          onSelectGrade={(g) => navigate(`/classes/${g}`)}
        />
      );
    }
    if (currentPath === '/facilities') {
      return <FacilitiesPage facilities={data.facilities} />;
    }
    if (currentPath === '/honors') {
      return <HonorsPage honors={data.honors} />;
    }
    if (currentPath === '/news' || currentPath.startsWith('/news/')) {
      const newsMatch = currentPath.match(/^\/news\/(\d+)$/);
      const selectedId = newsMatch ? Number(newsMatch[1]) : null;
      return (
        <NewsPage
          news={data.news}
          selectedNewsId={selectedId}
          onSelectNews={(id) => navigate(id ? `/news/${id}` : '/news')}
        />
      );
    }
    if (currentPath === '/gallery') {
      return <GalleryPage gallery={data.gallery} />;
    }
    if (currentPath === '/calendar') {
      return <CalendarPage events={data.calendar} />;
    }
    if (currentPath === '/faq') {
      return <FaqPage faqs={data.faqs} />;
    }
    if (currentPath === '/privacy') {
      return <PrivacyPage settings={data.settings} />;
    }
    if (currentPath === '/contact') {
      return <ContactPage settings={data.settings} />;
    }

    // Clean 404 fallback
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-3xl font-extrabold text-[#0B192C]">صفحه مورد نظر یافت نشد</h1>
        <p className="text-sm text-slate-600">مسیر درخواستی در پورتال مدرسه وجود ندارد.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-5 py-2.5 rounded-lg bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
        >
          بازگشت به صفحه اصلی
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <SiteHeader settings={data.settings} currentPath={currentPath} onNavigate={navigate} />
      <SectionRibbon
        currentPath={currentPath}
        onNavigate={navigate}
        onOpenSearch={() => {
          setSearchInitial('');
          setSearchOpen(true);
        }}
      />

      <main className="flex-1">{renderPublicPage()}</main>

      <SiteFooter settings={data.settings} onNavigate={navigate} />

      <AmbientMusicPlayer
        musicUrl={data.settings.bg_music_url}
        musicTitle={data.settings.bg_music_title}
        enabled={data.settings.bg_music_enabled === 1}
      />

      <QuickSearchModal
        isOpen={searchOpen}
        initialQuery={searchInitial}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
      />
    </div>
  );
}
