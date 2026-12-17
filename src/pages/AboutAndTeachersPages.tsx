import { useMemo, useState } from 'react';
import { Award, Compass, Eye, History, Search, ShieldCheck, Users } from 'lucide-react';
import type { PublicBootstrapData, SchoolValueItem, Teacher } from '../types/school.ts';
import { safeJsonParse } from '../utils/formatters.ts';
import { ResilientImage } from '../components/SchoolCrest.tsx';

interface AboutPageProps {
  data: PublicBootstrapData;
  onNavigate: (path: string) => void;
}

export function AboutPage({ data, onNavigate }: AboutPageProps) {
  const { settings, teachers, gallery } = data;
  const values = safeJsonParse<SchoolValueItem[]>(settings.values_json, []);
  const leadership = teachers.filter((t) => t.is_leadership === 1);
  const campusImages = gallery.slice(0, 4);

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8 space-y-3">
        <p className="text-xs font-semibold text-[#1E40AF]">آشنایی کامل با مدرسه</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B192C]">
          معرفی {settings.school_name}
        </h1>
        <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
          {settings.intro_text}
        </p>
      </div>

      {/* History & Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-7 space-y-4">
          <div className="flex items-center gap-2.5 text-[#0B192C]">
            <History className="w-5 h-5 text-[#C89B3C]" />
            <h2 className="text-xl font-bold">تاریخچه تأسیس و پیشینه مدرسه</h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 leading-loose whitespace-pre-line">
            {settings.history_text}
          </p>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0B192C] text-white rounded-xl p-7 space-y-3">
            <div className="flex items-center gap-2 text-amber-300">
              <Eye className="w-5 h-5" />
              <h2 className="text-lg font-bold">چشم‌انداز مدرسه</h2>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{settings.vision_text}</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-3">
            <div className="flex items-center gap-2 text-[#1E40AF]">
              <Compass className="w-5 h-5" />
              <h2 className="text-lg font-bold text-[#0B192C]">مأموریت آموزشی و تربیتی</h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{settings.mission_text}</p>
          </div>
        </div>
      </div>

      {/* Values & Educational Goals */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#1E40AF]">منشور ارزش‌ها</p>
          <h2 className="text-2xl font-bold text-[#0B192C] mt-1">اهداف و ارزش‌های بنیادین</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {values.map((v, index) => (
            <div key={index} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0B192C] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#C89B3C]" />
              </div>
              <h3 className="text-base font-bold text-[#0B192C]">{v.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{v.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership & Executive Staff */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1E40AF]">راهبری مدرسه</p>
            <h2 className="text-2xl font-bold text-[#0B192C] mt-1">مدیر، معاونان و کادر اجرایی</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/teachers')}
            className="text-sm font-semibold text-[#1E40AF] hover:text-[#0B192C] cursor-pointer"
          >
            مشاهده تمامی دبیران و کادر آموزشی
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {leadership.map((person) => (
            <TeacherCard key={person.id} teacher={person} />
          ))}
        </div>
      </section>

      {/* Campus Environment Images */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#1E40AF]">فضای فیزیکی</p>
          <h2 className="text-2xl font-bold text-[#0B192C] mt-1">تصاویر محیط مدرسه</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {campusImages.map((img) => (
            <div key={img.id} className="border border-slate-200 rounded-xl overflow-hidden bg-white">
              <div className="aspect-[4/3]">
                <ResilientImage
                  src={img.media_url}
                  alt={img.title}
                  fallbackTitle={img.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-bold text-[#0B192C]">{img.title}</p>
                <p className="text-xs text-slate-500 mt-1">{img.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

interface TeachersPageProps {
  teachers: Teacher[];
}

export function TeachersPage({ teachers }: TeachersPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'leadership' | 'teachers'>('all');

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return teachers.filter((t) => {
      if (roleFilter === 'leadership' && t.is_leadership !== 1) return false;
      if (roleFilter === 'teachers' && t.is_leadership === 1) return false;
      if (!q) return true;
      return (
        t.full_name.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.grades.toLowerCase().includes(q) ||
        t.leadership_role.toLowerCase().includes(q)
      );
    });
  }, [teachers, searchTerm, roleFilter]);

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-7 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#1E40AF]">سرمایه انسانی مدرسه</p>
          <h1 className="text-3xl font-extrabold text-[#0B192C] mt-1">دبیران و کادر آموزشی</h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            معرفی کادر مدیریت، معاونان و دبیران دروس تخصصی پایه‌های هفتم، هشتم و نهم.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {[
              { id: 'all', label: 'همه همکاران' },
              { id: 'leadership', label: 'مدیریت و معاونان' },
              { id: 'teachers', label: 'دبیران تخصصی' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id as 'all' | 'leadership' | 'teachers')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  roleFilter === tab.id ? 'bg-white text-[#0B192C] shadow-sm' : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جست‌وجوی نام، درس یا پایه..."
              className="w-full pr-9 pl-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 text-sm">
          دبیر یا همکار مدیریتی مطابق با فیلتر انتخاب‌شده یافت نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((teacher) => (
            <TeacherCard key={teacher.id} teacher={teacher} />
          ))}
        </div>
      )}
    </div>
  );
}

function TeacherCard({ teacher }: { teacher: Teacher }) {
  return (
    <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5 hover:border-[#1E40AF] transition-colors">
      <div className="space-y-4">
        <div className="flex items-start gap-4">
          {teacher.photo_url ? (
            <ResilientImage
              src={teacher.photo_url}
              alt={teacher.full_name}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-[#0B192C] text-amber-300 flex items-center justify-center shrink-0">
              <Users className="w-7 h-7" />
            </div>
          )}
          <div className="min-w-0 space-y-1">
            <h3 className="text-base font-bold text-[#0B192C]">{teacher.full_name}</h3>
            <p className="text-xs font-semibold text-[#1E40AF]">
              {teacher.leadership_role || `دبیر ${teacher.subject}`}
            </p>
            <p className="text-xs text-slate-500">پایه‌های آموزشی: {teacher.grades}</p>
          </div>
        </div>

        <div className="space-y-2 pt-3 border-t border-slate-100">
          <p className="text-sm text-slate-700 leading-relaxed">{teacher.bio}</p>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-100 rounded-lg p-3.5 space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B192C]">
          <Award className="w-3.5 h-3.5 text-[#C89B3C]" />
          <span>سوابق تحصیلی و کاری</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{teacher.education_history}</p>
      </div>
    </article>
  );
}
