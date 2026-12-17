import {
  ArrowLeft,
  Award,
  BookOpen,
  Building2,
  Calendar,
  ChevronLeft,
  Clock,
  GraduationCap,
  MapPin,
  Megaphone,
  Newspaper,
  Phone,
  Search,
  Users,
} from 'lucide-react';
import type { PublicBootstrapData } from '../types/school.ts';
import { formatPersianDate, gradeLabel, toPersianDigits } from '../utils/formatters.ts';
import { ResilientImage } from '../components/SchoolCrest.tsx';

interface HomePageProps {
  data: PublicBootstrapData;
  onNavigate: (path: string) => void;
  onOpenSearch: (initialQuery?: string) => void;
}

export function HomePage({ data, onNavigate, onOpenSearch }: HomePageProps) {
  const { settings, news, teachers, facilities, honors, gallery, calendar } = data;

  const leadNews = news[0];
  const secondaryNews = news.slice(1, 4);
  const announcements = news.filter((item) => item.is_announcement === 1).slice(0, 4);
  const previewTeachers = teachers.slice(0, 4);
  const previewFacilities = facilities.slice(0, 6);
  const previewHonors = honors.slice(0, 4);
  const previewGallery = gallery.slice(0, 6);

  return (
    <div className="page-enter">
      {/* 1. Hero Section */}
      <section className="relative bg-[#0B192C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <ResilientImage
            src={settings.hero_image}
            alt={settings.school_name}
            fallbackTitle={settings.school_name}
            className="w-full h-full object-cover opacity-45"
          />
          <div
            className="absolute inset-0 bg-gradient-to-l from-[#0B192C]/95 via-[#0B192C]/80 to-[#0B192C]/55"
            aria-hidden="true"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-amber-300">
              <span>{settings.school_name}</span>
              <span aria-hidden="true">·</span>
              <span>شعار مدرسه: «{settings.motto}»</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight text-white">
              {settings.hero_title}
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              {settings.hero_subtitle}
            </p>

            {/* Primary CTA + Quick Search Trigger */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/classes')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C89B3C] hover:bg-[#b5892f] text-[#0B192C] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>کلاس‌ها و پایه‌های تحصیلی</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>معرفی و تاریخچه مدرسه</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenSearch('')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-white/20 text-slate-200 hover:text-white hover:border-white/40 text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>جست‌وجو در سایت</span>
              </button>
            </div>
          </div>
        </div>

        {/* Operational Utility Strip (Bottom of Hero) */}
        <div className="relative bg-[#081220]/90 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm text-slate-200">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-4 h-4 text-amber-400 shrink-0" />
              <span>دوره اول متوسطه پسرانه · هفتم، هشتم، نهم</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">{settings.office_hours}</span>
            </div>
            <div className="flex items-center gap-2.5 lg:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('/calendar')}
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-white font-medium cursor-pointer"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>تقویم برنامه‌ها ({toPersianDigits(calendar.length)} رویداد)</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Short Intro & Principal's Message */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-[#1E40AF]">درباره دبیرستان</p>
              <h2 className="text-2xl font-bold text-[#0B192C]">
                تربیت دانش‌آموزان پرسشگر، منظم و توانمند
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {settings.intro_text}
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xl font-bold text-[#0B192C] tabular-nums">{toPersianDigits(3)}</p>
                <p className="text-xs text-slate-500 mt-1">پایه تحصیلی</p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#0B192C] tabular-nums">{toPersianDigits(teachers.length)}</p>
                <p className="text-xs text-slate-500 mt-1">کادر و دبیران</p>
              </div>
              <div>
                <p className="text-xl font-bold text-[#0B192C] tabular-nums">{toPersianDigits(facilities.length)}</p>
                <p className="text-xs text-slate-500 mt-1">فضای تخصصی</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#0B192C] text-white rounded-xl p-7 sm:p-9 flex flex-col justify-between">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-amber-300">پیام مدیریت</p>
              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                هم‌افزایی دانش، تلاش و تربیت اخلاقی در مسیر آینده‌سازی
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-loose">
                {settings.principal_message}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-white">{settings.principal_name}</p>
                <p className="text-xs text-slate-300 mt-0.5">{settings.principal_title}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-white cursor-pointer"
              >
                <span>آشنایی با چشم‌انداز و کادر اجرایی</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Latest News & Announcements */}
      <section className="bg-white border-y border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#1E40AF]">اطلاع‌رسانی و رویدادها</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1">
                آخرین اخبار و اطلاعیه‌های مدرسه
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/news')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:text-[#0B192C] cursor-pointer"
            >
              <span>آرشیو کامل اخبار</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {news.length === 0 ? (
            <div className="border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
              هنوز خبری منتشر نشده است.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Lead News Story */}
              {leadNews && (
                <article
                  onClick={() => onNavigate(`/news/${leadNews.id}`)}
                  className="lg:col-span-5 group border border-slate-200 rounded-xl overflow-hidden bg-white hover:border-[#1E40AF] transition-colors cursor-pointer"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                    <ResilientImage
                      src={leadNews.featured_image}
                      alt={leadNews.title}
                      fallbackTitle={leadNews.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#1E40AF]">{leadNews.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatPersianDate(leadNews.published_at)}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0B192C] group-hover:text-[#1E40AF] transition-colors leading-snug">
                      {leadNews.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{leadNews.summary}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B192C] pt-1">
                      <span>مطالعه مشروح خبر</span>
                      <ChevronLeft className="w-4 h-4" />
                    </span>
                  </div>
                </article>
              )}

              {/* Secondary News List */}
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 pb-2 border-b border-slate-200">
                  <Newspaper className="w-4 h-4 text-[#1E40AF]" />
                  <span>تازه‌ترین خبرها</span>
                </div>
                {secondaryNews.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">خبر دیگری ثبت نشده است.</p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {secondaryNews.map((item) => (
                      <article
                        key={item.id}
                        onClick={() => onNavigate(`/news/${item.id}`)}
                        className="py-4 first:pt-1 group cursor-pointer"
                      >
                        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatPersianDate(item.published_at)}</span>
                        </div>
                        <h3 className="text-sm font-bold text-[#0B192C] group-hover:text-[#1E40AF] transition-colors leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                          {item.summary}
                        </p>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {/* Important Announcements */}
              <div className="lg:col-span-3 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B192C]">
                  <Megaphone className="w-4 h-4 text-[#C89B3C]" />
                  <span>اطلاعیه‌های فوری</span>
                </div>
                {announcements.length === 0 ? (
                  <p className="text-xs text-slate-500">اطلاعیه فعالی ثبت نشده است.</p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {announcements.map((ann) => (
                      <button
                        key={ann.id}
                        type="button"
                        onClick={() => onNavigate(`/news/${ann.id}`)}
                        className="w-full text-right py-3 first:pt-0 last:pb-0 group cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-[#0B192C] group-hover:text-[#1E40AF] leading-relaxed">
                          {ann.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">{formatPersianDate(ann.published_at)}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Academic Grades (7, 8, 9) + Teachers Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-14">
        {/* Grades Band */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#1E40AF]">برنامه آموزشی</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1">
                پایه‌های تحصیلی دوره اول متوسطه
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/classes')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:text-[#0B192C] cursor-pointer"
            >
              <span>مشاهده برنامه هفتگی و فایل‌ها</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[7, 8, 9].map((grade) => {
              const count = data.classes.filter((c) => c.grade === grade).length;
              return (
                <div
                  key={grade}
                  onClick={() => onNavigate(`/classes/${grade}`)}
                  className="bg-white border border-slate-200 hover:border-[#1E40AF] rounded-xl p-6 transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1E40AF]">متوسطه اول</span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {toPersianDigits(count)} کلاس ثبت‌شده
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#0B192C]">{gradeLabel(grade)}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {grade === 7 && 'ورود به دوره متوسطه اول، تقویت پایه‌های علمی و آشنایی با کارگاه‌ها و آزمایشگاه.'}
                      {grade === 8 && 'تعمق در مفاهیم علوم و ریاضی، مشارکت در جشنواره‌های علمی و مهارت‌های فناوری.'}
                      {grade === 9 && 'تثبیت دانش دوره اول، آمادگی آزمون‌های جامع و مشاوره تخصصی هدایت تحصیلی.'}
                    </p>
                  </div>
                  <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#0B192C]">
                    <span>مشاهده برنامه کلاسی {gradeLabel(grade)}</span>
                    <ChevronLeft className="w-4 h-4 text-[#C89B3C]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Teachers Preview */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#1E40AF]">کادر آموزشی و مدیریت</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1">
                معرفی دبیران و همکاران اجرایی
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/teachers')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:text-[#0B192C] cursor-pointer"
            >
              <span>مشاهده فهرست کامل دبیران</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {previewTeachers.map((teacher) => (
              <div
                key={teacher.id}
                onClick={() => onNavigate('/teachers')}
                className="bg-white border border-slate-200 hover:border-[#1E40AF] rounded-xl p-5 transition-colors cursor-pointer space-y-4"
              >
                <div className="flex items-center gap-3.5">
                  {teacher.photo_url ? (
                    <ResilientImage
                      src={teacher.photo_url}
                      alt={teacher.full_name}
                      className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-[#0B192C] text-amber-300 flex items-center justify-center shrink-0 font-bold text-lg">
                      <Users className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#0B192C] truncate">{teacher.full_name}</h3>
                    <p className="text-xs text-[#1E40AF] font-medium mt-0.5 truncate">
                      {teacher.leadership_role || teacher.subject}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{teacher.bio}</p>
                <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                  مقطع تدریس: {teacher.grades}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Facilities Showcase */}
      <section className="bg-white border-y border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#1E40AF]">تجهیزات و فضاهای مدرسه</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1">
                امکانات آموزشی، آزمایشگاهی و ورزشی
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/facilities')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:text-[#0B192C] cursor-pointer"
            >
              <span>معرفی کامل امکانات</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {previewFacilities.map((facility) => (
              <div
                key={facility.id}
                onClick={() => onNavigate('/facilities')}
                className="group border border-slate-200 hover:border-[#1E40AF] rounded-xl overflow-hidden bg-white transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <ResilientImage
                    src={facility.image_url}
                    alt={facility.title}
                    fallbackTitle={facility.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Building2 className="w-3.5 h-3.5 text-[#C89B3C]" />
                    <span>{facility.category}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B192C]">{facility.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{facility.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Honors & Gallery Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-14">
        {/* Honors */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#1E40AF]">دستاوردها</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1">
                افتخارات علمی، فرهنگی و ورزشی
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/honors')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:text-[#0B192C] cursor-pointer"
            >
              <span>مشاهده تمام افتخارات</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {previewHonors.map((honor) => (
              <div
                key={honor.id}
                onClick={() => onNavigate('/honors')}
                className="bg-white border border-slate-200 hover:border-[#C89B3C] rounded-xl p-5 transition-colors cursor-pointer space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#1E40AF]">{honor.category}</span>
                  <span>{honor.year_label}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Award className="w-5 h-5 text-[#C89B3C] shrink-0 mt-0.5" />
                  <h3 className="text-sm font-bold text-[#0B192C] leading-snug">{honor.title}</h3>
                </div>
                <p className="text-xs font-medium text-slate-700">{honor.rank_title}</p>
                <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 truncate">
                  {honor.recipient_name}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Gallery Preview */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#1E40AF]">نگارخانه مدرسه</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B192C] mt-1">
                گالری تصاویر و رویدادها
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:text-[#0B192C] cursor-pointer"
            >
              <span>ورود به گالری کامل</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {previewGallery.map((item) => (
              <div
                key={item.id}
                onClick={() => onNavigate('/gallery')}
                className="group relative aspect-square rounded-xl overflow-hidden border border-slate-200 cursor-pointer bg-slate-100"
              >
                <ResilientImage
                  src={item.media_url}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B192C]/85 via-transparent to-transparent flex items-end p-3">
                  <div className="text-white">
                    <p className="text-[11px] text-amber-300">{item.category}</p>
                    <p className="text-xs font-semibold line-clamp-1">{item.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Quick Contact CTA Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="bg-[#0B192C] text-white rounded-xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
              <BookOpen className="w-4 h-4" />
              <span>ارتباط مستقیم با دفتر دبیرستان</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">
              پرسشی درباره ثبت‌نام، برنامه‌های آموزشی یا ارتباط با دبیران دارید؟
            </h2>
            <p className="text-sm text-slate-300 flex flex-wrap items-center gap-4 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-400" />
                {settings.address}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="w-4 h-4 text-amber-400" />
                {settings.phone}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-5 py-3 rounded-lg bg-[#C89B3C] hover:bg-[#b5892f] text-[#0B192C] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              ارسال پیام و نقشه مدرسه
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/faq')}
              className="px-5 py-3 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              سؤالات متداول
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
