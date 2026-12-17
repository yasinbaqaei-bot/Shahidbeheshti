import { useState } from 'react';
import { Edit3, FileText, Plus, Trash2, Upload } from 'lucide-react';
import type {
  AdminOverviewData,
  ClassRoom,
  Facility,
  NewsItem,
  ScheduleDay,
  Teacher,
} from '../../types/school.ts';
import { formatFileSize, formatPersianDate, gradeLabel, safeJsonParse, toPersianDigits, uploadAdminFile } from '../../utils/formatters.ts';
import { ResilientImage } from '../../components/SchoolCrest.tsx';

interface TabCommonProps {
  token: string;
  data: AdminOverviewData;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

// ==================== 1. NEWS MANAGEMENT ====================
export function AdminNewsTab({ token, data, onRefresh, onNotify }: TabCommonProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('اخبار آموزشی');
  const [featuredImage, setFeaturedImage] = useState('');
  const [status, setStatus] = useState<'published' | 'draft' | 'scheduled'>('published');
  const [scheduledFor, setScheduledFor] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSummary('');
    setContent('');
    setCategory('اخبار آموزشی');
    setFeaturedImage('');
    setStatus('published');
    setScheduledFor('');
    setIsAnnouncement(false);
  };

  const loadForEdit = (item: NewsItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setSummary(item.summary);
    setContent(item.content);
    setCategory(item.category);
    setFeaturedImage(item.featured_image);
    setStatus(item.status);
    setScheduledFor(item.scheduled_for || '');
    setIsAnnouncement(item.is_announcement === 1);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadAdminFile(token, file);
      setFeaturedImage(uploaded.url);
      onNotify('تصویر شاخص با موفقیت بارگذاری شد.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'خطا در بارگذاری تصویر', true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/news/${editingId}` : '/api/admin/news';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title,
          summary,
          content,
          category,
          featured_image: featuredImage,
          status,
          scheduled_for: status === 'scheduled' ? scheduledFor : null,
          is_announcement: isAnnouncement,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'خطا در ذخیره خبر');
      onNotify(editingId ? 'خبر با موفقیت ویرایش شد.' : 'خبر جدید با موفقیت ثبت شد.');
      resetForm();
      await onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'خطا در ذخیره خبر', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/news/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('حذف خبر ناموفق بود.');
      onNotify('خبر حذف شد.');
      await onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'خطا در حذف', true);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-[#0B192C]">
            {editingId ? 'ویرایش خبر' : 'انتشار خبر یا اطلاعیه جدید'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer">
              انصراف از ویرایش
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">عنوان خبر *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">دسته‌بندی</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-[#1E40AF]"
            >
              <option value="اطلاعیه‌های مدرسه">اطلاعیه‌های مدرسه</option>
              <option value="اخبار آموزشی">اخبار آموزشی</option>
              <option value="ورزشی و پرورشی">ورزشی و پرورشی</option>
              <option value="جشنواره‌ها و افتخارات">جشنواره‌ها و افتخارات</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">خلاصه خبر</label>
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">متن کامل خبر *</label>
          <textarea
            rows={5}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#1E40AF]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">وضعیت انتشار</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'published' | 'draft' | 'scheduled')}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="published">منتشر شود</option>
              <option value="draft">ذخیره به عنوان پیش‌نویس</option>
              <option value="scheduled">زمان‌بندی انتشار</option>
            </select>
          </div>

          {status === 'scheduled' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">زمان انتشار (ISO / UTC)</label>
              <input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                dir="ltr"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">تصویر شاخص (آپلود یا نشانی)</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="/api/uploads/..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                dir="ltr"
              />
              <label className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 cursor-pointer shrink-0 inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" />
                <span>آپلود</span>
                <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" />
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnnouncement}
              onChange={(e) => setIsAnnouncement(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>نمایش در بخش اطلاعیه‌های فوری صفحه اصلی</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'در حال ذخیره...' : editingId ? 'به‌روزرسانی خبر' : 'ثبت خبر'}</span>
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 text-sm font-bold text-[#0B192C]">
          فهرست اخبار ({toPersianDigits(data.news.length)})
        </div>
        <div className="divide-y divide-slate-100">
          {data.news.map((item) => (
            <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#1E40AF]">{item.category}</span>
                  <span>·</span>
                  <span>
                    {item.status === 'published' ? 'منتشرشده' : item.status === 'draft' ? 'پیش‌نویس' : 'زمان‌بندی‌شده'}
                  </span>
                  <span>·</span>
                  <span>{formatPersianDate(item.published_at)}</span>
                </div>
                <p className="text-sm font-bold text-[#0B192C]">{item.title}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => loadForEdit(item)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>ویرایش</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-xs font-medium text-red-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== 2. TEACHERS MANAGEMENT ====================
export function AdminTeachersTab({ token, data, onRefresh, onNotify }: TabCommonProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [fullName, setFullName] = useState('');
  const [subject, setSubject] = useState('');
  const [grades, setGrades] = useState('هفتم، هشتم و نهم');
  const [educationHistory, setEducationHistory] = useState('');
  const [bio, setBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isLeadership, setIsLeadership] = useState(false);
  const [leadershipRole, setLeadershipRole] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setSubject('');
    setGrades('هفتم، هشتم و نهم');
    setEducationHistory('');
    setBio('');
    setPhotoUrl('');
    setIsLeadership(false);
    setLeadershipRole('');
  };

  const loadTeacher = (t: Teacher) => {
    setEditingId(t.id);
    setFullName(t.full_name);
    setSubject(t.subject);
    setGrades(t.grades);
    setEducationHistory(t.education_history);
    setBio(t.bio);
    setPhotoUrl(t.photo_url);
    setIsLeadership(t.is_leadership === 1);
    setLeadershipRole(t.leadership_role);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const up = await uploadAdminFile(token, file);
      setPhotoUrl(up.url);
      onNotify('تصویر پروفایل بارگذاری شد.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'خطا در آپلود تصویر', true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingId ? `/api/admin/teachers/${editingId}` : '/api/admin/teachers';
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          full_name: fullName,
          subject,
          grades,
          education_history: educationHistory,
          bio,
          photo_url: photoUrl,
          is_leadership: isLeadership,
          leadership_role: leadershipRole,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'خطا در ثبت اطلاعات دبیر');
      onNotify(editingId ? 'مشخصات دبیر به‌روزرسانی شد.' : 'دبیر جدید اضافه شد.');
      resetForm();
      await onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'خطا', true);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/admin/teachers/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      onNotify('دبیر حذف شد.');
      await onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-[#0B192C]">
            {editingId ? 'ویرایش مشخصات دبیر / کادر' : 'افزودن دبیر یا عضو کادر اجرایی'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs text-slate-500 cursor-pointer">
              انصراف
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">نام و نام خانوادگی *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">درس تدریسی / حوزه *</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">پایه‌های آموزشی</label>
            <input
              type="text"
              value={grades}
              onChange={(e) => setGrades(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">سوابق تحصیلی و کاری</label>
            <textarea
              rows={2}
              value={educationHistory}
              onChange={(e) => setEducationHistory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">توضیحات و معرفی کوتاه</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">تصویر پروفایل</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                dir="ltr"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <label className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium cursor-pointer shrink-0">
                آپلود
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="pt-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isLeadership}
                onChange={(e) => setIsLeadership(e.target.checked)}
              />
              <span>عضو کادر مدیریت / معاونان</span>
            </label>
          </div>

          {isLeadership && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">سمت اجرایی</label>
              <input
                type="text"
                value={leadershipRole}
                onChange={(e) => setLeadershipRole(e.target.value)}
                placeholder="مثلاً: معاون آموزشی"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] text-white text-xs font-bold cursor-pointer"
          >
            {editingId ? 'ذخیره تغییرات' : 'افزودن دبیر'}
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {data.teachers.map((t) => (
          <div key={t.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#0B192C]">{t.full_name}</p>
              <p className="text-xs text-slate-500">
                {t.leadership_role || t.subject} · {t.grades}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => loadTeacher(t)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer"
              >
                ویرایش
              </button>
              <button
                type="button"
                onClick={() => handleDelete(t.id)}
                className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-700 cursor-pointer"
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== 3. CLASSES & RESOURCES MANAGEMENT ====================
export function AdminClassesTab({ token, data, onRefresh, onNotify }: TabCommonProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [grade, setGrade] = useState<7 | 8 | 9>(7);
  const [className, setClassName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [homeroomTeacher, setHomeroomTeacher] = useState('');
  const [capacity, setCapacity] = useState(30);
  const [description, setDescription] = useState('');
  const [subjectsText, setSubjectsText] = useState('ریاضی، علوم تجربی، ادبیات فارسی، زبان انگلیسی');
  const [activitiesText, setActivitiesText] = useState('کارگاه آزمایشگاه، انجمن کتاب‌خوانی');
  const [schedule, setSchedule] = useState<ScheduleDay[]>([
    { day: 'شنبه', periods: ['ریاضی', 'فارسی', 'علوم', 'زبان', 'قرآن'] },
    { day: 'یکشنبه', periods: ['علوم', 'ریاضی', 'اجتماعی', 'فناوری', 'ورزش'] },
    { day: 'دوشنبه', periods: ['عربی', 'فارسی', 'ریاضی', 'هنر', 'نگارش'] },
    { day: 'سه‌شنبه', periods: ['ریاضی', 'زبان', 'علوم', 'اجتماعی', 'پژوهش'] },
    { day: 'چهارشنبه', periods: ['فارسی', 'عربی', 'علوم', 'ورزش', 'فوق‌برنامه'] },
  ]);

  // Resource upload form
  const [resGrade, setResGrade] = useState<7 | 8 | 9>(7);
  const [resTitle, setResTitle] = useState('');
  const [resSubject, setResSubject] = useState('');
  const [resDesc, setResDesc] = useState('');

  const loadClass = (c: ClassRoom) => {
    setEditingId(c.id);
    setGrade(c.grade);
    setClassName(c.class_name);
    setRoomNumber(c.room_number);
    setHomeroomTeacher(c.homeroom_teacher);
    setCapacity(c.student_capacity);
    setDescription(c.description);
    setSubjectsText(safeJsonParse<string[]>(c.subjects_json, []).join('، '));
    setActivitiesText(safeJsonParse<string[]>(c.activities_json, []).join('، '));
    const parsedSchedule = safeJsonParse<ScheduleDay[]>(c.schedule_json, []);
    if (parsedSchedule.length > 0) setSchedule(parsedSchedule);
  };

  const handleClassSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/admin/classes/${editingId}` : '/api/admin/classes';
    const res = await fetch(url, {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        grade,
        class_name: className,
        room_number: roomNumber,
        homeroom_teacher: homeroomTeacher,
        student_capacity: Number(capacity) || 30,
        description,
        subjects: subjectsText.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
        activities: activitiesText.split(/[،,]/).map((s) => s.trim()).filter(Boolean),
        schedule,
      }),
    });
    if (res.ok) {
      onNotify(editingId ? 'اطلاعات کلاس به‌روزرسانی شد.' : 'کلاس جدید ثبت شد.');
      setEditingId(null);
      setClassName('');
      await onRefresh();
    } else {
      onNotify('خطا در ذخیره اطلاعات کلاس', true);
    }
  };

  const handleResourceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!resTitle.trim()) {
      onNotify('ابتدا عنوان فایل آموزشی را وارد کنید.', true);
      return;
    }
    try {
      const up = await uploadAdminFile(token, file);
      const res = await fetch('/api/admin/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          grade: resGrade,
          title: resTitle,
          subject: resSubject || 'عمومی',
          description: resDesc,
          file_url: up.url,
          file_name: up.fileName,
          file_size: up.sizeBytes,
        }),
      });
      if (!res.ok) throw new Error('ثبت فایل ناموفق بود.');
      onNotify('فایل آموزشی بارگذاری و منتشر شد.');
      setResTitle('');
      setResSubject('');
      setResDesc('');
      await onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'خطا در بارگذاری فایل', true);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleClassSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-[#0B192C]">
            {editingId ? 'ویرایش کلاس و برنامه هفتگی' : 'افزودن کلاس جدید به پایه‌های ۷، ۸ و ۹'}
          </h2>
          {editingId && (
            <button type="button" onClick={() => setEditingId(null)} className="text-xs text-slate-500 cursor-pointer">
              انصراف
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">پایه تحصیلی</label>
            <select
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value) as 7 | 8 | 9)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value={7}>پایه هفتم</option>
              <option value={8}>پایه هشتم</option>
              <option value={9}>پایه نهم</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">نام کلاس *</label>
            <input
              type="text"
              required
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="مثلاً: هفتم ۲"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">شماره کلاس</label>
            <input
              type="text"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">دبیر راهنما</label>
            <input
              type="text"
              value={homeroomTeacher}
              onChange={(e) => setHomeroomTeacher(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">توضیحات پایه / کلاس</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">دروس (با کاما جدا کنید)</label>
            <textarea
              rows={2}
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">ویرایش برنامه هفتگی</label>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-right">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-2.5">روز</th>
                  <th className="p-2.5">زنگ ۱</th>
                  <th className="p-2.5">زنگ ۲</th>
                  <th className="p-2.5">زنگ ۳</th>
                  <th className="p-2.5">زنگ ۴</th>
                  <th className="p-2.5">زنگ ۵</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedule.map((row, dIdx) => (
                  <tr key={row.day}>
                    <td className="p-2 font-bold text-[#0B192C]">{row.day}</td>
                    {[0, 1, 2, 3, 4].map((pIdx) => (
                      <td key={pIdx} className="p-1.5">
                        <input
                          type="text"
                          value={row.periods[pIdx] || ''}
                          onChange={(e) => {
                            const next = [...schedule];
                            const periods = [...next[dIdx]!.periods];
                            periods[pIdx] = e.target.value;
                            next[dIdx] = { ...next[dIdx]!, periods };
                            setSchedule(next);
                          }}
                          className="w-full px-2 py-1 border border-slate-200 rounded text-xs"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] text-white text-xs font-bold cursor-pointer"
          >
            {editingId ? 'به‌روزرسانی کلاس' : 'ثبت کلاس'}
          </button>
        </div>
      </form>

      {/* Existing Classes */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {data.classes.map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#0B192C]">
                {gradeLabel(c.grade)} — {c.class_name}
              </p>
              <p className="text-xs text-slate-500">{c.homeroom_teacher}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loadClass(c)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer"
              >
                ویرایش برنامه
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch(`/api/admin/classes/${c.id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  if (res.ok) {
                    onNotify('کلاس حذف شد.');
                    await onRefresh();
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-700 cursor-pointer"
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Educational Files Upload */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0B192C] flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#1E40AF]" />
          <span>بارگذاری فایل‌های آموزشی پایه‌ها (PDF و تصاویر مجاز)</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">پایه</label>
            <select
              value={resGrade}
              onChange={(e) => setResGrade(Number(e.target.value) as 7 | 8 | 9)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value={7}>پایه هفتم</option>
              <option value={8}>پایه هشتم</option>
              <option value={9}>پایه نهم</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">عنوان فایل</label>
            <input
              type="text"
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="نمونه سؤال فصل ۱ ریاضی"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">نام درس</label>
            <input
              type="text"
              value={resSubject}
              onChange={(e) => setResSubject(e.target.value)}
              placeholder="ریاضی"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <label className="px-4 py-2.5 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] text-white text-xs font-bold text-center cursor-pointer inline-flex items-center justify-center gap-2">
            <Upload className="w-4 h-4" />
            <span>انتخاب و بارگذاری فایل</span>
            <input type="file" accept=".pdf,image/*" onChange={handleResourceUpload} className="hidden" />
          </label>
        </div>

        <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
          {data.resources.map((r) => (
            <div key={r.id} className="py-3 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-[#0B192C]">{r.title}</span>
                <span className="text-slate-500 mr-2">
                  ({gradeLabel(r.grade)} · {r.subject} · {formatFileSize(r.file_size)})
                </span>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/resources/${r.id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  onNotify('فایل حذف شد.');
                  await onRefresh();
                }}
                className="text-red-700 hover:underline cursor-pointer"
              >
                حذف
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==================== 4. FACILITIES & HONORS MANAGEMENT ====================
export function AdminFacilitiesAndHonorsTab({
  token,
  data,
  mode,
  onRefresh,
  onNotify,
}: TabCommonProps & { mode: 'facilities' | 'honors' }) {
  // Facilities state
  const [facEditId, setFacEditId] = useState<number | null>(null);
  const [facTitle, setFacTitle] = useState('');
  const [facCat, setFacCat] = useState('فضای آموزشی');
  const [facDesc, setFacDesc] = useState('');
  const [facImg, setFacImg] = useState('');
  const [facCap, setFacCap] = useState('');

  // Honors state
  const [honTitle, setHonTitle] = useState('');
  const [honCat, setHonCat] = useState<'علمی' | 'ورزشی' | 'فرهنگی' | 'جشنواره' | 'دانش‌آموزان برتر'>('علمی');
  const [honRecip, setHonRecip] = useState('');
  const [honGrade, setHonGrade] = useState('پایه نهم');
  const [honYear, setHonYear] = useState('۱۴۰۵-۱۴۰۶');
  const [honRank, setHonRank] = useState('');
  const [honDesc, setHonDesc] = useState('');

  if (mode === 'facilities') {
    const loadFac = (f: Facility) => {
      setFacEditId(f.id);
      setFacTitle(f.title);
      setFacCat(f.category);
      setFacDesc(f.description);
      setFacImg(f.image_url);
      setFacCap(f.capacity_note);
    };

    const submitFac = async (e: React.FormEvent) => {
      e.preventDefault();
      const url = facEditId ? `/api/admin/facilities/${facEditId}` : '/api/admin/facilities';
      const res = await fetch(url, {
        method: facEditId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: facTitle,
          category: facCat,
          description: facDesc,
          image_url: facImg,
          capacity_note: facCap,
        }),
      });
      if (res.ok) {
        onNotify('امکانات مدرسه ذخیره شد.');
        setFacEditId(null);
        setFacTitle('');
        setFacDesc('');
        setFacImg('');
        setFacCap('');
        await onRefresh();
      } else {
        onNotify('خطا در ذخیره امکانات', true);
      }
    };

    return (
      <div className="space-y-8">
        <form onSubmit={submitFac} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0B192C]">
            {facEditId ? 'ویرایش امکانات مدرسه' : 'افزودن امکانات جدید'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="عنوان امکان (مثلاً: سالن مطالعه)"
              value={facTitle}
              onChange={(e) => setFacTitle(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <input
              type="text"
              placeholder="دسته‌بندی"
              value={facCat}
              onChange={(e) => setFacCat(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <input
              type="text"
              placeholder="ظرفیت یا توضیح کوتاه"
              value={facCap}
              onChange={(e) => setFacCap(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="توضیحات کامل..."
            value={facDesc}
            onChange={(e) => setFacDesc(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <input
                type="text"
                placeholder="نشانی تصویر"
                value={facImg}
                onChange={(e) => setFacImg(e.target.value)}
                dir="ltr"
                className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-lg"
              />
              <label className="px-3 py-2 rounded-lg bg-slate-100 text-xs font-medium cursor-pointer">
                آپلود تصویر
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const up = await uploadAdminFile(token, f);
                      setFacImg(up.url);
                      onNotify('تصویر بارگذاری شد.');
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#0B192C] text-white text-xs font-bold cursor-pointer"
            >
              {facEditId ? 'به‌روزرسانی' : 'ثبت امکان جدید'}
            </button>
          </div>
        </form>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
          {data.facilities.map((f) => (
            <div key={f.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ResilientImage src={f.image_url} alt={f.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                <div>
                  <p className="text-sm font-bold text-[#0B192C]">{f.title}</p>
                  <p className="text-xs text-slate-500">{f.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadFac(f)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs cursor-pointer"
                >
                  ویرایش
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/facilities/${f.id}`, {
                      method: 'DELETE',
                      headers: { Authorization: `Bearer ${token}` },
                    });
                    onNotify('حذف شد.');
                    await onRefresh();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-red-200 text-xs text-red-700 cursor-pointer"
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Honors mode
  const submitHonor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/honors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: honTitle,
        category: honCat,
        recipient_name: honRecip,
        grade: honGrade,
        year_label: honYear,
        rank_title: honRank,
        description: honDesc,
      }),
    });
    if (res.ok) {
      onNotify('افتخار جدید ثبت شد.');
      setHonTitle('');
      setHonRecip('');
      setHonRank('');
      setHonDesc('');
      await onRefresh();
    } else {
      onNotify('خطا در ثبت افتخار', true);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={submitHonor} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C]">ثبت افتخار یا دستاورد جدید</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="عنوان افتخار / مسابقه"
            value={honTitle}
            onChange={(e) => setHonTitle(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <select
            value={honCat}
            onChange={(e) =>
              setHonCat(e.target.value as 'علمی' | 'ورزشی' | 'فرهنگی' | 'جشنواره' | 'دانش‌آموزان برتر')
            }
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="علمی">علمی</option>
            <option value="ورزشی">ورزشی</option>
            <option value="فرهنگی">فرهنگی</option>
            <option value="جشنواره">جشنواره</option>
            <option value="دانش‌آموزان برتر">دانش‌آموزان برتر</option>
          </select>
          <input
            type="text"
            placeholder="مقام / رتبه (مثلاً: رتبه اول ناحیه)"
            value={honRank}
            onChange={(e) => setHonRank(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="نام دانش‌آموز یا تیم"
            value={honRecip}
            onChange={(e) => setHonRecip(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <input
            type="text"
            placeholder="پایه تحصیلی"
            value={honGrade}
            onChange={(e) => setHonGrade(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <input
            type="text"
            placeholder="سال تحصیلی"
            value={honYear}
            onChange={(e) => setHonYear(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <textarea
          rows={2}
          placeholder="توضیحات"
          value={honDesc}
          onChange={(e) => setHonDesc(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
        />
        <div className="flex justify-end">
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B192C] text-white text-xs font-bold cursor-pointer">
            ثبت افتخار
          </button>
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {data.honors.map((h) => (
          <div key={h.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#0B192C]">{h.title}</p>
              <p className="text-xs text-slate-500">
                {h.category} · {h.rank_title} · {h.recipient_name}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await fetch(`/api/admin/honors/${h.id}`, {
                  method: 'DELETE',
                  headers: { Authorization: `Bearer ${token}` },
                });
                onNotify('افتخار حذف شد.');
                await onRefresh();
              }}
              className="px-3 py-1.5 rounded-lg border border-red-200 text-xs text-red-700 cursor-pointer"
            >
              حذف
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== 5. GALLERY MANAGEMENT (MULTI-IMAGE UPLOAD) ====================
export function AdminGalleryTab({ token, data, onRefresh, onNotify }: TabCommonProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<
    'مدرسه' | 'اردوها' | 'مراسم‌ها' | 'فعالیت‌های دانش‌آموزی' | 'مسابقات' | 'جشن‌ها و مناسبت‌ها'
  >('مدرسه');
  const [caption, setCaption] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const up = await uploadAdminFile(token, file);
        const mediaType = up.mimeType.startsWith('video/') ? 'video' : 'image';
        await fetch('/api/admin/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            title: title.trim() || file.name.replace(/\.[^.]+$/, ''),
            category,
            media_type: mediaType,
            media_url: up.url,
            caption,
            event_date: eventDate,
          }),
        });
      }
      onNotify(`${toPersianDigits(files.length)} رسانه با موفقیت در گالری ثبت شد.`);
      setTitle('');
      setCaption('');
      await onRefresh();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'خطا در بارگذاری گروهی', true);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0B192C]">بارگذاری یک یا چند تصویر / ویدئو در گالری</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="عنوان پیش‌فرض (اختیاری)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <select
            value={category}
            onChange={(e) =>
              setCategory(
                e.target.value as
                  | 'مدرسه'
                  | 'اردوها'
                  | 'مراسم‌ها'
                  | 'فعالیت‌های دانش‌آموزی'
                  | 'مسابقات'
                  | 'جشن‌ها و مناسبت‌ها'
              )
            }
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
          >
            <option value="مدرسه">مدرسه</option>
            <option value="اردوها">اردوها</option>
            <option value="مراسم‌ها">مراسم‌ها</option>
            <option value="فعالیت‌های دانش‌آموزی">فعالیت‌های دانش‌آموزی</option>
            <option value="مسابقات">مسابقات</option>
            <option value="جشن‌ها و مناسبت‌ها">جشن‌ها و مناسبت‌ها</option>
          </select>
          <input
            type="text"
            placeholder="تاریخ رویداد (مثلاً: ۱۴۰۵/۰۹/۱۵)"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <input
            type="text"
            placeholder="توضیحات کوتاه..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
          <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B192C] hover:bg-[#1E3A8A] text-white text-xs font-bold cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'در حال بارگذاری...' : 'انتخاب چند تصویر / ویدئو'}</span>
            <input type="file" multiple accept="image/*,video/mp4" onChange={handleMultiUpload} className="hidden" />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.gallery.map((g) => (
          <div key={g.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="aspect-[4/3] bg-slate-100">
              <ResilientImage src={g.media_url} alt={g.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-3.5 space-y-2">
              <p className="text-xs font-bold text-[#0B192C] truncate">{g.title}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{g.category}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/gallery/${g.id}`, {
                      method: 'DELETE',
                      headers: { Authorization: `Bearer ${token}` },
                    });
                    onNotify('رسانه حذف شد.');
                    await onRefresh();
                  }}
                  className="text-red-700 font-semibold cursor-pointer"
                >
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
