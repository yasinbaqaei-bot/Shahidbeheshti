import { useEffect, useState } from 'react';
import { Search, X, ArrowLeft } from 'lucide-react';
import { formatPersianDate, gradeLabel } from '../utils/formatters.ts';

interface SearchResults {
  news: Array<{ id: number; title: string; summary: string; category: string; published_at: string }>;
  teachers: Array<{ id: number; full_name: string; subject: string; grades: string; leadership_role: string }>;
  facilities: Array<{ id: number; title: string; category: string; description: string }>;
  classes: Array<{ id: number; grade: number; class_name: string; description: string }>;
  honors: Array<{ id: number; title: string; category: string; recipient_name: string; rank_title: string }>;
  faqs: Array<{ id: number; question: string; answer: string }>;
}

interface QuickSearchModalProps {
  isOpen: boolean;
  initialQuery?: string;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export function QuickSearchModal({ isOpen, initialQuery = '', onClose, onNavigate }: QuickSearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      return;
    }

    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/public/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as SearchResults;
          setResults(data);
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => window.clearTimeout(timer);
  }, [query, isOpen]);

  if (!isOpen) return null;

  const go = (path: string) => {
    onNavigate(path);
    onClose();
  };

  const totalCount = results
    ? results.news.length +
      results.teachers.length +
      results.facilities.length +
      results.classes.length +
      results.honors.length +
      results.faqs.length
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-start justify-center p-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="جست‌وجوی سریع در وب‌سایت مدرسه"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200">
          <Search className="w-5 h-5 text-[#1E40AF] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در اخبار، دبیران، پایه‌های تحصیلی، امکانات و افتخارات..."
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
            aria-label="بستن جست‌وجو"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {!query.trim() && (
            <p className="text-sm text-slate-500 text-center py-6">
              عبارت مورد نظر خود را تایپ کنید (مثلاً: ریاضی، پایه هفتم، آزمایشگاه، خوارزمی).
            </p>
          )}

          {loading && <p className="text-sm text-slate-500 text-center py-6">در حال جست‌وجو...</p>}

          {!loading && results && totalCount === 0 && (
            <p className="text-sm text-slate-500 text-center py-6">نتیجه‌ای با این عبارت یافت نشد.</p>
          )}

          {!loading && results && results.news.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 mb-2">اخبار و اطلاعیه‌ها</h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {results.news.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(`/news/${item.id}`)}
                    className="w-full text-right px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.category} · {formatPersianDate(item.published_at)}
                      </p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && results && results.teachers.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 mb-2">دبیران و کادر مدرسه</h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {results.teachers.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => go('/teachers')}
                    className="w-full text-right px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{t.full_name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {t.leadership_role || t.subject} · {t.grades}
                      </p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && results && results.classes.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-400 mb-2">کلاس‌ها و پایه‌ها</h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {results.classes.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => go(`/classes/${c.grade}`)}
                    className="w-full text-right px-4 py-3 hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {gradeLabel(c.grade)} — {c.class_name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{c.description}</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {!loading && results && (results.facilities.length > 0 || results.honors.length > 0 || results.faqs.length > 0) && (
            <div className="space-y-3">
              {results.facilities.map((f) => (
                <button
                  key={`fac-${f.id}`}
                  type="button"
                  onClick={() => go('/facilities')}
                  className="w-full text-right px-4 py-3 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{f.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">امکانات مدرسه · {f.category}</p>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
              {results.honors.map((h) => (
                <button
                  key={`hon-${h.id}`}
                  type="button"
                  onClick={() => go('/honors')}
                  className="w-full text-right px-4 py-3 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{h.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">افتخارات · {h.rank_title}</p>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
              {results.faqs.map((q) => (
                <button
                  key={`faq-${q.id}`}
                  type="button"
                  onClick={() => go('/faq')}
                  className="w-full text-right px-4 py-3 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                    <p className="text-xs text-slate-500 mt-0.5">سؤالات متداول</p>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
