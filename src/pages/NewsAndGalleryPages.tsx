import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Megaphone, Play, Search, User, X } from 'lucide-react';
import type { GalleryItem, NewsItem } from '../types/school.ts';
import { formatPersianDate } from '../utils/formatters.ts';
import { ResilientImage } from '../components/SchoolCrest.tsx';

interface NewsPageProps {
  news: NewsItem[];
  selectedNewsId: number | null;
  onSelectNews: (id: number | null) => void;
}

export function NewsPage({ news, selectedNewsId, onSelectNews }: NewsPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('همه');
  const [onlyAnnouncements, setOnlyAnnouncements] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>(['همه']);
    news.forEach((n) => set.add(n.category));
    return Array.from(set);
  }, [news]);

  const filteredNews = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return news.filter((item) => {
      if (onlyAnnouncements && item.is_announcement !== 1) return false;
      if (selectedCategory !== 'همه' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q)
      );
    });
  }, [news, searchTerm, selectedCategory, onlyAnnouncements]);

  // Dedicated Single News Detail Page
  if (selectedNewsId !== null) {
    const article = news.find((n) => n.id === selectedNewsId);
    if (!article) {
      return (
        <div className="page-enter max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#0B192C]">خبر مورد نظر یافت نشد</h1>
          <button
            type="button"
            onClick={() => onSelectNews(null)}
            className="px-5 py-2.5 rounded-lg bg-[#0B192C] text-white text-sm font-medium cursor-pointer"
          >
            بازگشت به فهرست اخبار
          </button>
        </div>
      );
    }

    const related = news.filter((n) => n.id !== article.id).slice(0, 3);

    return (
      <div className="page-enter max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <button
          type="button"
          onClick={() => onSelectNews(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E40AF] hover:text-[#0B192C] cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به اخبار و اطلاعیه‌ها</span>
        </button>

        <article className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {article.featured_image && (
            <div className="aspect-[16/9] bg-slate-100">
              <ResilientImage
                src={article.featured_image}
                alt={article.title}
                fallbackTitle={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="font-semibold text-[#1E40AF]">{article.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatPersianDate(article.published_at)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                {article.author_name}
              </span>
              {article.is_announcement === 1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C89B3C] font-semibold">اطلاعیه رسمی مدرسه</span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] leading-snug">
              {article.title}
            </h1>

            <p className="text-base font-medium text-slate-700 leading-relaxed border-b border-slate-200 pb-6">
              {article.summary}
            </p>

            <div className="text-base text-slate-700 leading-loose whitespace-pre-line max-w-prose">
              {article.content}
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#0B192C]">سایر اخبار و اطلاعیه‌ها</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => {
                    onSelectNews(rel.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="bg-white border border-slate-200 hover:border-[#1E40AF] rounded-xl p-5 cursor-pointer space-y-2 transition-colors"
                >
                  <p className="text-xs text-slate-500">{formatPersianDate(rel.published_at)}</p>
                  <h3 className="text-sm font-bold text-[#0B192C] line-clamp-2">{rel.title}</h3>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-7 space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#1E40AF]">خبرنامه رسمی</p>
          <h1 className="text-3xl font-extrabold text-[#0B192C] mt-1">اخبار و اطلاعیه‌های دبیرستان</h1>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    selectedCategory === cat ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOnlyAnnouncements((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                onlyAnnouncements
                  ? 'bg-amber-50 border-[#C89B3C] text-[#0B192C]'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Megaphone className="w-3.5 h-3.5 text-[#C89B3C]" />
              <span>فقط اطلاعیه‌ها</span>
            </button>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جست‌وجو در عنوان و متن خبر..."
              className="w-full pr-9 pl-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
            />
          </div>
        </div>
      </div>

      {filteredNews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 text-sm">
          خبری مطابق با جست‌وجو یا فیلتر انتخاب‌شده یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((item) => (
            <article
              key={item.id}
              onClick={() => {
                onSelectNews(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group bg-white border border-slate-200 hover:border-[#1E40AF] rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer transition-colors"
            >
              <div>
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  <ResilientImage
                    src={item.featured_image}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#1E40AF]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatPersianDate(item.published_at)}</span>
                  </div>
                  <h2 className="text-base font-bold text-[#0B192C] group-hover:text-[#1E40AF] transition-colors leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </div>
              <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{item.author_name}</span>
                <span className="font-semibold text-[#0B192C]">مشاهده خبر</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

const GALLERY_CATEGORIES = [
  'همه',
  'مدرسه',
  'اردوها',
  'مراسم‌ها',
  'فعالیت‌های دانش‌آموزی',
  'مسابقات',
  'جشن‌ها و مناسبت‌ها',
] as const;

export function GalleryPage({ gallery }: { gallery: GalleryItem[] }) {
  const [category, setCategory] = useState<string>('همه');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const filtered = category === 'همه' ? gallery : gallery.filter((g) => g.category === category);

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-7 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#1E40AF]">آرشیو چندرسانه‌ای</p>
          <h1 className="text-3xl font-extrabold text-[#0B192C] mt-1">گالری تصاویر و ویدئوها</h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                category === cat ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 text-sm">
          تصویر یا ویدئویی در این دسته‌بندی ثبت نشده است.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setLightboxItem(item)}
              className="group bg-white border border-slate-200 hover:border-[#1E40AF] rounded-xl overflow-hidden cursor-pointer transition-colors"
            >
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                {item.media_type === 'video' ? (
                  <div className="w-full h-full bg-[#0B192C] flex flex-col items-center justify-center text-white gap-2">
                    <Play className="w-10 h-10 text-amber-300" />
                    <span className="text-xs">پخش ویدئو</span>
                  </div>
                ) : (
                  <ResilientImage
                    src={item.media_url}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                )}
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-[#1E40AF]">{item.category}</span>
                  <span>{item.event_date}</span>
                </div>
                <h2 className="text-sm font-bold text-[#0B192C]">{item.title}</h2>
                {item.caption && <p className="text-xs text-slate-600 line-clamp-2">{item.caption}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-4xl w-full bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-bold text-[#0B192C]">{lightboxItem.title}</h3>
                <p className="text-xs text-slate-500">
                  {lightboxItem.category} {lightboxItem.event_date ? `· ${lightboxItem.event_date}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="بستن پیش‌نمایش"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[70vh]">
              {lightboxItem.media_type === 'video' ? (
                <video src={lightboxItem.media_url} controls className="max-h-[70vh] w-full" />
              ) : (
                <img
                  src={lightboxItem.media_url}
                  alt={lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-auto object-contain"
                />
              )}
            </div>
            {lightboxItem.caption && (
              <div className="px-5 py-3.5 text-sm text-slate-700 bg-white border-t border-slate-200">
                {lightboxItem.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
