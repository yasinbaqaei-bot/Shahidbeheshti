import { useState } from 'react';
import { Award, BookOpen, Building2, Calendar, Download, FileText, GraduationCap, Sparkles, Trophy, Users } from 'lucide-react';
import type { ClassResource, ClassRoom, Facility, HonorItem, ScheduleDay } from '../types/school.ts';
import { formatFileSize, gradeLabel, safeJsonParse, toPersianDigits } from '../utils/formatters.ts';
import { ResilientImage } from '../components/SchoolCrest.tsx';

interface ClassesPageProps {
  classes: ClassRoom[];
  resources: ClassResource[];
  selectedGrade: 7 | 8 | 9;
  onSelectGrade: (grade: 7 | 8 | 9) => void;
}

export function ClassesPage({ classes, resources, selectedGrade, onSelectGrade }: ClassesPageProps) {
  const gradeClasses = classes.filter((c) => c.grade === selectedGrade);
  const gradeResources = resources.filter((r) => r.grade === selectedGrade);
  const primaryClass = gradeClasses[0];

  const subjects = primaryClass ? safeJsonParse<string[]>(primaryClass.subjects_json, []) : [];
  const schedule = primaryClass ? safeJsonParse<ScheduleDay[]>(primaryClass.schedule_json, []) : [];
  const activities = primaryClass ? safeJsonParse<string[]>(primaryClass.activities_json, []) : [];

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-7 space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#1E40AF]">آموزش متوسطه اول</p>
          <h1 className="text-3xl font-extrabold text-[#0B192C] mt-1">
            کلاس‌های آموزشی و برنامه هفتگی — {gradeLabel(selectedGrade)}
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            معرفی کلاس‌ها، برنامه هفتگی دروس، فعالیت‌های علمی و فایل‌های کمک‌آموزشی قابل دانلود برای دانش‌آموزان و اولیا.
          </p>
        </div>

        {/* Grade Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-xl w-fit">
          {([7, 8, 9] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onSelectGrade(g)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                selectedGrade === g
                  ? 'bg-[#0B192C] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white hover:text-[#0B192C]'
              }`}
            >
              {gradeLabel(g)}
            </button>
          ))}
        </div>
      </div>

      {/* Grade Classrooms List */}
      {gradeClasses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
          اطلاعات کلاس‌های این پایه هنوز در پنل مدیریت ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gradeClasses.map((cls) => (
              <div key={cls.id} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#1E40AF]">{gradeLabel(cls.grade)}</span>
                  <span className="tabular-nums">{cls.room_number || 'کلاس آموزشی'}</span>
                </div>
                <h2 className="text-xl font-bold text-[#0B192C]">{cls.class_name}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{cls.description}</p>
                <div className="pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">دبیر راهنما / مشاور:</span>{' '}
                    {cls.homeroom_teacher || 'تعیین‌نشده'}
                  </p>
                  <p className="tabular-nums">
                    <span className="font-semibold text-slate-800">ظرفیت استاندارد:</span>{' '}
                    {toPersianDigits(cls.student_capacity)} دانش‌آموز
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Weekly Schedule Table */}
          {schedule.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-5 h-5 text-[#C89B3C]" />
                  <h2 className="text-lg font-bold text-[#0B192C]">
                    برنامه هفتگی {primaryClass?.class_name}
                  </h2>
                </div>
                <span className="text-xs text-slate-500">شنبه تا چهارشنبه</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3.5 px-5">روز هفته</th>
                      <th className="py-3.5 px-4 tabular-nums">زنگ ۱</th>
                      <th className="py-3.5 px-4 tabular-nums">زنگ ۲</th>
                      <th className="py-3.5 px-4 tabular-nums">زنگ ۳</th>
                      <th className="py-3.5 px-4 tabular-nums">زنگ ۴</th>
                      <th className="py-3.5 px-4 tabular-nums">زنگ ۵</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {schedule.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5 font-bold text-[#0B192C] whitespace-nowrap">{row.day}</td>
                        {[0, 1, 2, 3, 4].map((pIdx) => (
                          <td key={pIdx} className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {row.periods[pIdx] || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Subjects & Activities Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#0B192C]">
                <BookOpen className="w-5 h-5 text-[#1E40AF]" />
                <h2 className="text-lg font-bold">دروس و سرفصل‌های {gradeLabel(selectedGrade)}</h2>
              </div>
              {subjects.length === 0 ? (
                <p className="text-sm text-slate-500">فهرست دروس ثبت نشده است.</p>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {subjects.map((subj, idx) => (
                    <li
                      key={idx}
                      className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-sm font-medium text-slate-800 flex items-center gap-2"
                    >
                      <GraduationCap className="w-4 h-4 text-[#C89B3C] shrink-0" />
                      <span>{subj}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#0B192C]">
                <Sparkles className="w-5 h-5 text-[#C89B3C]" />
                <h2 className="text-lg font-bold">فعالیت‌های آموزشی و فوق‌برنامه</h2>
              </div>
              {activities.length === 0 ? (
                <p className="text-sm text-slate-500">فعالیتی ثبت نشده است.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {activities.map((act, idx) => (
                    <li key={idx} className="py-3 first:pt-0 last:pb-0 text-sm text-slate-700 leading-relaxed">
                      {act}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Educational Files & Downloads */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#1E40AF]" />
                <h2 className="text-lg font-bold text-[#0B192C]">
                  فایل‌ها و جزوات آموزشی {gradeLabel(selectedGrade)}
                </h2>
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {toPersianDigits(gradeResources.length)} فایل بارگذاری‌شده
              </span>
            </div>

            {gradeResources.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                هنوز فایل آموزشی برای {gradeLabel(selectedGrade)} بارگذاری نشده است. فایل‌های PDF و جزوات از طریق پنل مدیریت اضافه می‌شوند.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gradeResources.map((res) => (
                  <div
                    key={res.id}
                    className="border border-slate-200 rounded-lg p-4 flex items-center justify-between gap-4 hover:border-[#1E40AF] transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-bold text-[#0B192C] truncate">{res.title}</p>
                      <p className="text-xs text-slate-500">
                        {res.subject} · {formatFileSize(res.file_size)}
                      </p>
                      {res.description && <p className="text-xs text-slate-600 line-clamp-1">{res.description}</p>}
                    </div>
                    <a
                      href={res.file_url}
                      download={res.file_name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] text-white text-xs font-semibold shrink-0 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>دریافت</span>
                    </a>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export function FacilitiesPage({ facilities }: { facilities: Facility[] }) {
  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-7 space-y-2">
        <p className="text-xs font-semibold text-[#1E40AF]">زیرساخت و تجهیزات</p>
        <h1 className="text-3xl font-extrabold text-[#0B192C]">امکانات و فضاهای آموزشی مدرسه</h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          آشنایی با کتابخانه، آزمایشگاه علوم، کارگاه کامپیوتر، سالن ورزشی، نمازخانه، حیاط مدرسه و کلاس‌های هوشمند.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {facilities.map((fac) => (
          <article
            key={fac.id}
            className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <ResilientImage
                  src={fac.image_url}
                  alt={fac.title}
                  fallbackTitle={fac.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Building2 className="w-4 h-4 text-[#C89B3C]" />
                  <span>{fac.category}</span>
                </div>
                <h2 className="text-xl font-bold text-[#0B192C]">{fac.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{fac.description}</p>
              </div>
            </div>
            {fac.capacity_note && (
              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 text-xs font-medium text-slate-600">
                ظرفیت و ویژگی: {fac.capacity_note}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

const HONOR_CATEGORIES = ['همه', 'علمی', 'ورزشی', 'فرهنگی', 'جشنواره', 'دانش‌آموزان برتر'] as const;

export function HonorsPage({ honors }: { honors: HonorItem[] }) {
  const [selectedCat, setSelectedCat] = useState<string>('همه');
  const filtered = selectedCat === 'همه' ? honors : honors.filter((h) => h.category === selectedCat);

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-7 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#1E40AF]">کارنامه درخشان دانش‌آموزان</p>
          <h1 className="text-3xl font-extrabold text-[#0B192C] mt-1">افتخارات و دستاوردهای مدرسه</h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            موفقیت‌های علمی، مقام‌های ورزشی، مسابقات فرهنگی، جشنواره‌ها و تقدیر از دانش‌آموزان برتر دبیرستان شهید بهشتی ناحیه دو ری.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
          {HONOR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                selectedCat === cat ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-white hover:text-[#0B192C]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 text-sm">
          در این دسته‌بندی هنوز افتخاری ثبت نشده است.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4 hover:border-[#C89B3C] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-[#1E40AF]">{item.category}</span>
                  <span>{item.year_label}</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#0B192C] text-amber-300 flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#0B192C] leading-snug">{item.title}</h2>
                    <p className="text-xs font-semibold text-[#C89B3C] mt-1">{item.rank_title}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  {item.recipient_name}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Award className="w-3.5 h-3.5 text-[#C89B3C]" />
                  {item.grade}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
