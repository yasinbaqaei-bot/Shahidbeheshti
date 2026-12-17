export type AdminRole = 'super_admin' | 'editor' | 'academic_manager';

export interface SchoolValueItem {
  title: string;
  description: string;
}

export interface SiteSettings {
  id: number;
  school_name: string;
  school_subtitle: string;
  motto: string;
  logo_url: string;
  hero_title: string;
  hero_subtitle: string;
  hero_image: string;
  intro_text: string;
  principal_name: string;
  principal_title: string;
  principal_message: string;
  history_text: string;
  vision_text: string;
  mission_text: string;
  values_json: string;
  address: string;
  phone: string;
  email: string;
  office_hours: string;
  map_lat: string;
  map_lng: string;
  map_label: string;
  social_eitaa: string;
  social_bale: string;
  social_shad: string;
  social_instagram: string;
  bg_music_url: string;
  bg_music_title: string;
  bg_music_enabled: number;
  updated_at: string;
}

export interface Teacher {
  id: number;
  full_name: string;
  subject: string;
  grades: string;
  education_history: string;
  bio: string;
  photo_url: string;
  is_leadership: number;
  leadership_role: string;
  display_order: number;
}

export interface NewsItem {
  id: number;
  title: string;
  summary: string;
  content: string;
  category: string;
  featured_image: string;
  status: 'published' | 'draft' | 'scheduled';
  is_announcement: number;
  published_at: string;
  scheduled_for: string | null;
  author_name: string;
}

export interface ScheduleDay {
  day: string;
  periods: string[];
}

export interface ClassRoom {
  id: number;
  grade: 7 | 8 | 9;
  class_name: string;
  room_number: string;
  homeroom_teacher: string;
  student_capacity: number;
  description: string;
  subjects_json: string;
  schedule_json: string;
  activities_json: string;
}

export interface ClassResource {
  id: number;
  grade: 7 | 8 | 9;
  class_id: number | null;
  title: string;
  subject: string;
  description: string;
  file_url: string;
  file_name: string;
  file_size: number;
  created_at: string;
}

export interface Facility {
  id: number;
  title: string;
  category: string;
  description: string;
  image_url: string;
  capacity_note: string;
  display_order: number;
}

export interface HonorItem {
  id: number;
  title: string;
  category: 'علمی' | 'ورزشی' | 'فرهنگی' | 'جشنواره' | 'دانش‌آموزان برتر';
  recipient_name: string;
  grade: string;
  year_label: string;
  rank_title: string;
  description: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: 'مدرسه' | 'اردوها' | 'مراسم‌ها' | 'فعالیت‌های دانش‌آموزی' | 'مسابقات' | 'جشن‌ها و مناسبت‌ها';
  media_type: 'image' | 'video';
  media_url: string;
  caption: string;
  event_date: string;
}

export interface CalendarEvent {
  id: number;
  title: string;
  event_date: string;
  category: string;
  grade_scope: string;
  description: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  display_order: number;
}

export interface ContactMessage {
  id: number;
  sender_name: string;
  sender_phone: string;
  sender_email: string;
  subject: string;
  message: string;
  is_read: number;
  created_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
  full_name: string;
  role: AdminRole;
  is_active: number;
  created_at: string;
  last_login_at: string | null;
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  username: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: string;
  created_at: string;
}

export interface PublicBootstrapData {
  settings: SiteSettings;
  teachers: Teacher[];
  news: NewsItem[];
  classes: ClassRoom[];
  resources: ClassResource[];
  facilities: Facility[];
  honors: HonorItem[];
  gallery: GalleryItem[];
  calendar: CalendarEvent[];
  faqs: FaqItem[];
}

export interface AdminOverviewData extends PublicBootstrapData {
  stats: {
    newsCount: number;
    teachersCount: number;
    classesCount: number;
    galleryCount: number;
    unreadMessages: number;
  };
  messages: ContactMessage[];
  logs: AuditLog[];
  users: AdminUser[];
}
