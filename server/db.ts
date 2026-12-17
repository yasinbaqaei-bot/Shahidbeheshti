import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const configuredDataDir = process.env.DATA_DIR?.trim();
export const DATA_DIR = configuredDataDir
  ? path.resolve(configuredDataDir)
  : path.resolve(process.cwd(), 'data');

export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'beheshti_school.sqlite');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      school_name TEXT NOT NULL,
      school_subtitle TEXT NOT NULL,
      motto TEXT NOT NULL,
      logo_url TEXT NOT NULL DEFAULT '',
      hero_title TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      hero_image TEXT NOT NULL,
      intro_text TEXT NOT NULL,
      principal_name TEXT NOT NULL,
      principal_title TEXT NOT NULL,
      principal_message TEXT NOT NULL,
      history_text TEXT NOT NULL,
      vision_text TEXT NOT NULL,
      mission_text TEXT NOT NULL,
      values_json TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      office_hours TEXT NOT NULL,
      map_lat TEXT NOT NULL,
      map_lng TEXT NOT NULL,
      map_label TEXT NOT NULL,
      social_eitaa TEXT NOT NULL DEFAULT '',
      social_bale TEXT NOT NULL DEFAULT '',
      social_shad TEXT NOT NULL DEFAULT '',
      social_instagram TEXT NOT NULL DEFAULT '',
      bg_music_url TEXT NOT NULL DEFAULT '',
      bg_music_title TEXT NOT NULL DEFAULT 'آوای آرام‌بخش مدرسه (پیش‌فرض)',
      bg_music_enabled INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('super_admin', 'editor', 'academic_manager')),
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      username TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      grades TEXT NOT NULL,
      education_history TEXT NOT NULL,
      bio TEXT NOT NULL,
      photo_url TEXT NOT NULL DEFAULT '',
      is_leadership INTEGER NOT NULL DEFAULT 0,
      leadership_role TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      featured_image TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL CHECK (status IN ('published', 'draft', 'scheduled')) DEFAULT 'published',
      is_announcement INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL DEFAULT (datetime('now')),
      scheduled_for TEXT,
      author_name TEXT NOT NULL DEFAULT 'روابط عمومی مدرسه',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grade INTEGER NOT NULL CHECK (grade IN (7, 8, 9)),
      class_name TEXT NOT NULL,
      room_number TEXT NOT NULL DEFAULT '',
      homeroom_teacher TEXT NOT NULL DEFAULT '',
      student_capacity INTEGER NOT NULL DEFAULT 30,
      description TEXT NOT NULL,
      subjects_json TEXT NOT NULL,
      schedule_json TEXT NOT NULL,
      activities_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS class_resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grade INTEGER NOT NULL CHECK (grade IN (7, 8, 9)),
      class_id INTEGER REFERENCES classes(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      file_url TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_size INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS facilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      capacity_note TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS honors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('علمی', 'ورزشی', 'فرهنگی', 'جشنواره', 'دانش‌آموزان برتر')),
      recipient_name TEXT NOT NULL,
      grade TEXT NOT NULL,
      year_label TEXT NOT NULL,
      rank_title TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('مدرسه', 'اردوها', 'مراسم‌ها', 'فعالیت‌های دانش‌آموزی', 'مسابقات', 'جشن‌ها و مناسبت‌ها')),
      media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')) DEFAULT 'image',
      media_url TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      event_date TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS calendar_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      event_date TEXT NOT NULL,
      category TEXT NOT NULL,
      grade_scope TEXT NOT NULL DEFAULT 'همه پایه‌ها',
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'عمومی',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_name TEXT NOT NULL,
      sender_phone TEXT NOT NULL DEFAULT '',
      sender_email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS uploaded_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stored_name TEXT NOT NULL UNIQUE,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      uploaded_by TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialContent();
}

function seedInitialContent(): void {
  const settingsCount = db.prepare('SELECT COUNT(*) AS cnt FROM site_settings').get() as { cnt: number };
  if (settingsCount.cnt === 0) {
    db.prepare(`
      INSERT INTO site_settings (
        id, school_name, school_subtitle, motto, logo_url,
        hero_title, hero_subtitle, hero_image, intro_text,
        principal_name, principal_title, principal_message,
        history_text, vision_text, mission_text, values_json,
        address, phone, email, office_hours,
        map_lat, map_lng, map_label,
        social_eitaa, social_bale, social_shad, social_instagram,
        bg_music_url, bg_music_title, bg_music_enabled
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      'دبیرستان شهید بهشتی ناحیه دو ری',
      'دوره اول متوسطه پسرانه · پایه‌های هفتم، هشتم و نهم',
      'دانش، تلاش، افتخار',
      '',
      'پرورش نسل اندیشمند، کوشا و متعهد در پرتو دانش و اخلاق',
      'دبیرستان دوره اول متوسطه پسرانه شهید بهشتی ناحیه دو ری؛ محیطی پویا و استاندارد برای شکوفایی استعدادهای علمی، فرهنگی و ورزشی نوجوانان.',
      '/src/assets/images/school_campus_hero_1797548637149.jpg',
      'دبیرستان شهید بهشتی ناحیه دو ری با تکیه بر کادر آموزشی مجرب، فضای آموزشی استاندارد و برنامه‌ریزی منسجم در پایه‌های هفتم، هشتم و نهم، بستر رشد همه‌جانبه دانش‌آموزان را در عرصه‌های علمی، پرورشی و مهارتی فراهم می‌آورد.',
      'مدیر محترم دبیرستان (نام از پنل مدیریت تکمیل شود)',
      'مدیریت دبیرستان شهید بهشتی ناحیه دو ری',
      'به نام خداوند جان و خرد. دوره متوسطه اول، سرآغاز شکل‌گیری هویت علمی، مسئولیت‌پذیری و کشف استعدادهای نوجوانان عزیز ماست. در دبیرستان شهید بهشتی ناحیه دو ری، با شعار «دانش، تلاش، افتخار» و با همراهی اولیای گرامی و دبیران دلسوز، می‌کوشیم فضایی سرشار از نشاط علمی، نظم تربیتی و پژوهش‌محوری برای فرزندان این مرز و بوم فراهم سازیم. (متن پیام مدیریت از بخش تنظیمات پنل مدیریت قابل ویرایش است.)',
      'این بخش ویژه درج تاریخچه تأسیس، سال آغاز به کار و پیشینه افتخارات دبیرستان شهید بهشتی ناحیه دو ری است. مدیر محترم سامانه می‌تواند تاریخچه دقیق مدرسه را از طریق پنل مدیریت در بخش تنظیمات سایت وارد و به‌روزرسانی نماید.',
      'تبدیل شدن به یکی از برترین مدارس دوره اول متوسطه در سطح استان تهران از منظر کیفیت آموزشی، مهارت‌آموزی نوین، تربیت دینی و اخلاقی و پرورش دانش‌آموزان پرسشگر و خلاق.',
      'ایجاد محیطی امن، منظم و انگیزه‌بخش با بهره‌گیری از روش‌های نوین تدریس، کارگاه‌های آزمایشگاهی و فناوری، و مشارکت سازنده خانواده و مدرسه در راستای رشد همه‌جانبه دانش‌آموزان.',
      JSON.stringify([
        { title: 'تعالی علمی و پژوهش‌محوری', description: 'تقویت تفکر انتقادی، آزمایشگاهی و برنامه‌ریزی درسی هدفمند در پایه‌های هفتم تا نهم.' },
        { title: 'اخلاق، ادب و مسئولیت‌پذیری', description: 'نهادینه‌سازی ارزش‌های اسلامی، احترام متقابل، نظم و روحیه کار گروهی.' },
        { title: 'تلاش مستمر و خودباوری', description: 'همراهی مستمر با دانش‌آموزان برای تبدیل استعدادهای فردی به دستاوردهای ماندگار.' },
        { title: 'پیوند استوار خانه و مدرسه', description: 'اطلاع‌رسانی شفاف، گفت‌وگوی منظم با اولیا و پایش مستمر پیشرفت تحصیلی.' }
      ]),
      'شهر ری، محدوده آموزش و پرورش ناحیه دو ری (نشانی دقیق از پنل مدیریت تکمیل شود)',
      'اطلاعات تماس نمونه — از پنل مدیریت تکمیل شود',
      'info@beheshti-rey2.example.ir',
      'شنبه تا چهارشنبه: ۷:۳۰ الی ۱۴:۰۰ (پنج‌شنبه‌ها با هماهنگی قبلی)',
      '35.5935',
      '51.4401',
      'دبیرستان شهید بهشتی · ناحیه دو ری',
      '',
      '',
      '',
      '',
      '',
      'آوای آرام‌بخش مدرسه (ملودی پیش‌فرض)',
      1
    );
  }

  const teachersCount = db.prepare('SELECT COUNT(*) AS cnt FROM teachers').get() as { cnt: number };
  if (teachersCount.cnt === 0) {
    const insertTeacher = db.prepare(`
      INSERT INTO teachers (full_name, subject, grades, education_history, bio, photo_url, is_leadership, leadership_role, display_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertTeacher.run(
      'نام مدیر محترم (محتوای نمونه)',
      'مدیریت و برنامه‌ریزی آموزشی',
      'کل مدرسه (هفتم، هشتم، نهم)',
      'اطلاعات سوابق تحصیلی و مدیریتی پس از ورود به پنل مدیریت تکمیل می‌گردد.',
      'مسئولیت راهبری کلان آموزشی، نظارت بر کیفیت تدریس و هماهنگی میان کادر اجرایی، دبیران و اولیای دانش‌آموزان.',
      '',
      1,
      'مدیر دبیرستان',
      1
    );
    insertTeacher.run(
      'نام معاون آموزشی (محتوای نمونه)',
      'معاونت آموزشی',
      'پایه‌های هفتم، هشتم و نهم',
      'اطلاعات سوابق آموزشی قابل ویرایش در پنل مدیریت.',
      'تنظیم برنامه هفتگی، پیگیری وضعیت تحصیلی دانش‌آموزان و هماهنگی آزمون‌ها و کارگاه‌های علمی.',
      '',
      1,
      'معاون آموزشی',
      2
    );
    insertTeacher.run(
      'نام معاون پرورشی (محتوای نمونه)',
      'معاونت پرورشی و فرهنگی',
      'پایه‌های هفتم، هشتم و نهم',
      'اطلاعات سوابق فرهنگی و تربیتی قابل ویرایش در پنل مدیریت.',
      'برنامه‌ریزی مراسم‌ها، اردوهای دانش‌آموزی، شوراهای دانش‌آموزی و فعالیت‌های فرهنگی و ورزشی.',
      '',
      1,
      'معاون پرورشی و تربیت‌بدنی',
      3
    );
    insertTeacher.run(
      'دبیر نمونه ریاضی (قابل ویرایش)',
      'ریاضی',
      'هفتم و هشتم',
      'نمونه معرفی دبیر — سوابق تحصیلی و سنوات تدریس از پنل مدیریت ثبت می‌شود.',
      'آموزش مفهومی ریاضیات دوره متوسطه اول همراه با حل تمرین‌های المپیادی و تقویتی.',
      '',
      0,
      '',
      4
    );
    insertTeacher.run(
      'دبیر نمونه علوم تجربی (قابل ویرایش)',
      'علوم تجربی',
      'هفتم، هشتم و نهم',
      'نمونه معرفی دبیر — سوابق آزمایشگاهی و تحصیلی از پنل مدیریت ثبت می‌شود.',
      'اجرای فعالیت‌های آزمایشگاهی در آزمایشگاه علوم مدرسه و هدایت پروژه‌های پژوهشی نوجوانان.',
      '',
      0,
      '',
      5
    );
    insertTeacher.run(
      'دبیر نمونه ادبیات فارسی (قابل ویرایش)',
      'زبان و ادبیات فارسی',
      'هفتم، هشتم و نهم',
      'نمونه معرفی دبیر — سوابق ادبی و آموزشی از پنل مدیریت ثبت می‌شود.',
      'پرورش مهارت‌های نگارش، انشا، خوانش متون کهن فارسی و هدایت انجمن ادبی مدرسه.',
      '',
      0,
      '',
      6
    );
  }

  const facilitiesCount = db.prepare('SELECT COUNT(*) AS cnt FROM facilities').get() as { cnt: number };
  if (facilitiesCount.cnt === 0) {
    const insertFacility = db.prepare(`
      INSERT INTO facilities (title, category, description, image_url, capacity_note, display_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertFacility.run(
      'کتابخانه مرکزی و سالن مطالعه',
      'فضای علمی و مطالعاتی',
      'کتابخانه دبیرستان شهید بهشتی با مجموعه‌ای از کتاب‌های درسی، کمک‌آموزشی، ادبیات نوجوان و منابع پژوهشی در محیطی آرام و نورگیر، میزبان مطالعه فردی و گروهی دانش‌آموزان است.',
      '/src/assets/images/school_library_1797548637760.jpg',
      'قابل استفاده در زنگ‌های مطالعه و فوق‌برنامه',
      1
    );
    insertFacility.run(
      'آزمایشگاه علوم تجربی',
      'پژوهش و آزمایشگاه',
      'مجهز به میزهای آزمایشگاهی استاندارد، میکروسکوپ‌های نوری و وسایل آزمایش‌های فیزیک، شیمی و زیست‌شناسی متناسب با سرفصل‌های پایه‌های هفتم تا نهم.',
      '/src/assets/images/school_science_lab_1797548637842.jpg',
      'ظرفیت کارگاهی یک کلاس کامل به صورت هم‌زمان',
      2
    );
    insertFacility.run(
      'کارگاه کامپیوتر و کلاس‌های هوشمند',
      'فناوری و مهارت دیجیتال',
      'کارگاه مجهز رایانه و تخته‌های هوشمند برای آموزش کار و فناوری، مبانی برنامه‌نویسی، تولید محتوای آموزشی و بهره‌گیری از ابزارهای دیجیتال در یادگیری دروس.',
      '/src/assets/images/school_computer_lab_1797548638263.jpg',
      'مجهز به سامانه شبکه داخلی و ویدئوپروژکتور',
      3
    );
    insertFacility.run(
      'سالن ورزشی سرپوشیده',
      'تربیت‌بدنی و نشاط',
      'فضای استاندارد تربیت‌بدنی برای برگزاری کلاس‌های ورزش، تمرین تیم‌های فوتسال، والیبال، بسکتبال و مسابقات ورزشی درون‌مدرسه‌ای و منطقه‌ای.',
      '/src/assets/images/school_sports_hall_1797548638368.jpg',
      'مناسب رشته‌های توپی و آمادگی جسمانی',
      4
    );
    insertFacility.run(
      'نمازخانه مدرسه',
      'فضای معنوی و فرهنگی',
      'نمازخانه آرام و آراسته برای اقامه نماز جماعت ظهر و عصر، برگزاری محافل قرآنی، جلسات فرهنگی و نشست‌های تربیتی دانش‌آموزان.',
      '/src/assets/images/school_prayer_hall_1797548638416.jpg',
      'برگزاری نماز جماعت روزانه و برنامه‌های مناسبتی',
      5
    );
    insertFacility.run(
      'حیاط و محوطه آموزشی مدرسه',
      'فضای باز و صبحگاه',
      'حیاط وسیع و ایمن مدرسه با فضای سبز مناسب، محل برگزاری مراسم صبحگاه، فعالیت‌های جمعی و استراحت دانش‌آموزان در زنگ‌های تفریح.',
      '/src/assets/images/school_campus_hero_1797548637149.jpg',
      'دارای فضای صبحگاه و زمین بازی روباز',
      6
    );
  }

  const classesCount = db.prepare('SELECT COUNT(*) AS cnt FROM classes').get() as { cnt: number };
  if (classesCount.cnt === 0) {
    const baseSchedule7 = [
      { day: 'شنبه', periods: ['ریاضی', 'ادبیات فارسی', 'علوم تجربی', 'زبان انگلیسی', 'پیام‌های آسمان'] },
      { day: 'یکشنبه', periods: ['قرآن', 'ریاضی', 'مطالعات اجتماعی', 'کار و فناوری', 'تربیت بدنی'] },
      { day: 'دوشنبه', periods: ['علوم تجربی', 'عربی', 'نگارش', 'تفکر و سبک زندگی', 'هنر'] },
      { day: 'سه‌شنبه', periods: ['ریاضی', 'زبان انگلیسی', 'ادبیات فارسی', 'مطالعات اجتماعی', 'فوق‌برنامه علمی'] },
      { day: 'چهارشنبه', periods: ['علوم تجربی', 'قرآن و پیام‌ها', 'عربی', 'تربیت بدنی', 'کارگاه پژوهش'] },
    ];
    const insertClass = db.prepare(`
      INSERT INTO classes (grade, class_name, room_number, homeroom_teacher, student_capacity, description, subjects_json, schedule_json, activities_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertClass.run(
      7,
      'هفتم ۱ (نمونه)',
      'کلاس ۱۰۱',
      'معرفی مشاور / دبیر راهنما (قابل ویرایش در پنل مدیریت)',
      30,
      'پایه هفتم نقطه ورود دانش‌آموزان به دوره متوسطه اول است. تمرکز اصلی بر مهارت‌آموزی در برنامه‌ریزی، تقویت پایه‌های ریاضی و علوم و سازگاری با فضای پویای دبیرستان است.',
      JSON.stringify(['ریاضی هفتم', 'علوم تجربی', 'ادبیات و نگارش فارسی', 'زبان انگلیسی', 'عربی', 'مطالعات اجتماعی', 'قرآن و پیام‌های آسمان', 'کار و فناوری', 'تفکر و سبک زندگی']),
      JSON.stringify(baseSchedule7),
      JSON.stringify(['کارگاه آشنایی با آزمایشگاه علوم', 'انجمن کتاب‌خوانی پایه هفتم', 'المپیاد ورزشی درون‌مدرسه‌ای'])
    );
    insertClass.run(
      8,
      'هشتم ۱ (نمونه)',
      'کلاس ۲۰۲',
      'معرفی مشاور / دبیر راهنما (قابل ویرایش در پنل مدیریت)',
      30,
      'در پایه هشتم دانش‌آموزان با عمق بیشتری وارد مباحث تحلیلی ریاضی، علوم تجربی، مهارت‌های دیجیتال و فعالیت‌های گروهی علمی می‌شوند.',
      JSON.stringify(['ریاضی هشتم', 'علوم تجربی', 'ادبیات و نگارش فارسی', 'زبان انگلیسی', 'عربی', 'مطالعات اجتماعی', 'قرآن و پیام‌های آسمان', 'کار و فناوری', 'فرهنگ و هنر']),
      JSON.stringify(baseSchedule7),
      JSON.stringify(['جشنواره خوارزمی (محور پژوهش و آزمایش)', 'کارگاه کدنویسی مقدماتی', 'مسابقات فرهنگی و قرآنی'])
    );
    insertClass.run(
      9,
      'نهم ۱ (نمونه)',
      'کلاس ۳۰۱',
      'معرفی مشاور / دبیر راهنما (قابل ویرایش در پنل مدیریت)',
      30,
      'پایه نهم سال تثبیت آموخته‌های دوره اول و آمادگی برای انتخاب رشته آگاهانه و ورود موفق به دوره متوسطه دوم است.',
      JSON.stringify(['ریاضی نهم', 'علوم تجربی', 'ادبیات و نگارش فارسی', 'زبان انگلیسی', 'عربی', 'مطالعات اجتماعی', 'قرآن و پیام‌های آسمان', 'آمادگی دفاعی', 'کار و فناوری']),
      JSON.stringify(baseSchedule7),
      JSON.stringify(['جلسات مشاوره هدایت تحصیلی', 'کارگاه‌های جمع‌بندی و آمادگی آزمون‌ها', 'تکمیل پروژه‌های علمی جشنواره نوجوان خوارزمی'])
    );
  }

  const newsCount = db.prepare('SELECT COUNT(*) AS cnt FROM news').get() as { cnt: number };
  if (newsCount.cnt === 0) {
    const insertNews = db.prepare(`
      INSERT INTO news (title, summary, content, category, featured_image, status, is_announcement, published_at, author_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertNews.run(
      'راه‌اندازی پورتال رسمی اطلاع‌رسانی دبیرستان شهید بهشتی ناحیه دو ری (خبر نمونه)',
      'وب‌سایت رسمی مدرسه با هدف ارتباط سریع‌تر اولیا، دانش‌آموزان و کادر آموزشی راه‌اندازی شد.',
      'وب‌سایت رسمی دبیرستان دوره اول متوسطه پسرانه شهید بهشتی ناحیه دو ری به منظور اطلاع‌رسانی شفاف اخبار، برنامه هفتگی کلاس‌ها، معرفی امکانات، افتخارات دانش‌آموزان و تسهیل ارتباط اولیا با مدیریت و دبیران راه‌اندازی گردید.\n\nمدیر محترم سامانه می‌تواند از بخش پنل مدیریت نسبت به انتشار اخبار جدید، ویرایش برنامه‌ها و تکمیل اطلاعات اختصاصی مدرسه اقدام نماید.',
      'اطلاعیه‌های مدرسه',
      '/src/assets/images/school_campus_hero_1797548637149.jpg',
      'published',
      1,
      new Date().toISOString(),
      'روابط عمومی دبیرستان'
    );
    insertNews.run(
      'برگزاری کارگاه‌های آزمایشگاهی و پژوهشی در سال تحصیلی جدید (خبر نمونه)',
      'برنامه‌ریزی استفاده منظم پایه‌های هفتم، هشتم و نهم از آزمایشگاه علوم و کارگاه کامپیوتر انجام شد.',
      'در راستای یادگیری عمیق و پژوهش‌محور، برنامه زمان‌بندی استفاده تمامی کلاس‌های پایه‌های هفتم، هشتم و نهم از آزمایشگاه علوم تجربی و کارگاه کامپیوتر تدوین و ابلاغ شد. این خبر به عنوان نمونه اولیه در سامانه درج شده و از طریق پنل مدیریت قابل ویرایش یا جایگزینی است.',
      'اخبار آموزشی',
      '/src/assets/images/school_science_lab_1797548637842.jpg',
      'published',
      0,
      new Date(Date.now() - 86400000 * 2).toISOString(),
      'معاونت آموزشی'
    );
    insertNews.run(
      'آغاز ثبت‌نام و آماده‌سازی تیم‌های ورزشی مدرسه (خبر نمونه)',
      'فعالیت‌های ورزشی سالن سرپوشیده برای مسابقات آموزشگاهی ناحیه دو ری آغاز می‌شود.',
      'معاونت پرورشی و تربیت‌بدنی دبیرستان برنامه تمرین‌های ورزشی دانش‌آموزان در رشته‌های فوتسال، والیبال و تنیس روی میز را تدوین کرده است. جزئیات زمان‌بندی از طریق این بخش به اطلاع دانش‌آموزان عزیز خواهد رسید.',
      'ورزشی و پرورشی',
      '/src/assets/images/school_sports_hall_1797548638368.jpg',
      'published',
      0,
      new Date(Date.now() - 86400000 * 5).toISOString(),
      'معاونت پرورشی'
    );
  }

  const honorsCount = db.prepare('SELECT COUNT(*) AS cnt FROM honors').get() as { cnt: number };
  if (honorsCount.cnt === 0) {
    const insertHonor = db.prepare(`
      INSERT INTO honors (title, category, recipient_name, grade, year_label, rank_title, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertHonor.run(
      'جشنواره نوجوان خوارزمی — محور آزمایشگاهی (نمونه)',
      'جشنواره',
      'دانش‌آموزان برگزیده مدرسه (نام از پنل مدیریت ثبت شود)',
      'پایه هشتم و نهم',
      'سال تحصیلی جاری',
      'برگزیده مرحله منطقه‌ای (نمونه)',
      'این رکورد نمونه برای نمایش ساختار بخش افتخارات علمی و جشنواره‌ها قرار داده شده است و از طریق پنل مدیریت قابل تکمیل است.'
    );
    insertHonor.run(
      'مسابقات علمی و المپیاد ریاضی ناحیه دو ری (نمونه)',
      'علمی',
      'تیم علمی دبیرستان (قابل تکمیل در پنل مدیریت)',
      'پایه نهم',
      'سال تحصیلی جاری',
      'رتبه برتر علمی (نمونه)',
      'نمونه ثبت دستاورد علمی جهت نمایش در صفحه افتخارات و صفحه اصلی مدرسه.'
    );
    insertHonor.run(
      'مسابقات ورزشی مدارس ناحیه دو ری (نمونه)',
      'ورزشی',
      'تیم منتخب ورزشی دبیرستان (قابل تکمیل)',
      'پایه‌های هفتم تا نهم',
      'سال تحصیلی جاری',
      'مقام تیمی (نمونه)',
      'نمونه ثبت مقام‌های ورزشی تیم‌های مدرسه‌ای در رشته‌های گروهی و انفرادی.'
    );
    insertHonor.run(
      'مسابقات فرهنگی، قرآن و عترت (نمونه)',
      'فرهنگی',
      'دانش‌آموزان فعال فرهنگی (قابل تکمیل)',
      'همه پایه‌ها',
      'سال تحصیلی جاری',
      'شایسته تقدیر (نمونه)',
      'نمونه افتخارات فرهنگی و هنری قابل ویرایش و افزودن از پنل مدیریت.'
    );
  }

  const galleryCount = db.prepare('SELECT COUNT(*) AS cnt FROM gallery_items').get() as { cnt: number };
  if (galleryCount.cnt === 0) {
    const insertGallery = db.prepare(`
      INSERT INTO gallery_items (title, category, media_type, media_url, caption, event_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertGallery.run(
      'نمایی از حیاط و ساختمان دبیرستان',
      'مدرسه',
      'image',
      '/src/assets/images/school_campus_hero_1797548637149.jpg',
      'فضای آموزشی دبیرستان شهید بهشتی ناحیه دو ری',
      '۱۴۰۵/۰۷/۰۱'
    );
    insertGallery.run(
      'فضای کتابخانه و مطالعه دانش‌آموزان',
      'فعالیت‌های دانش‌آموزی',
      'image',
      '/src/assets/images/school_library_1797548637760.jpg',
      'کتابخانه مرکزی مدرسه',
      '۱۴۰۵/۰۷/۱۵'
    );
    insertGallery.run(
      'آزمایشگاه علوم تجربی',
      'فعالیت‌های دانش‌آموزی',
      'image',
      '/src/assets/images/school_science_lab_1797548637842.jpg',
      'فعالیت‌های عملی و آزمایشگاهی',
      '۱۴۰۵/۰۸/۰۵'
    );
    insertGallery.run(
      'کارگاه کامپیوتر و آموزش هوشمند',
      'مدرسه',
      'image',
      '/src/assets/images/school_computer_lab_1797548638263.jpg',
      'کارگاه فناوری و کلاس هوشمند',
      '۱۴۰۵/۰۸/۲۰'
    );
    insertGallery.run(
      'سالن ورزشی و مسابقات آموزشگاهی',
      'مسابقات',
      'image',
      '/src/assets/images/school_sports_hall_1797548638368.jpg',
      'سالن ورزشی سرپوشیده دبیرستان',
      '۱۴۰۵/۰۹/۰۲'
    );
    insertGallery.run(
      'نمازخانه و مراسم‌های فرهنگی',
      'مراسم‌ها',
      'image',
      '/src/assets/images/school_prayer_hall_1797548638416.jpg',
      'فضای آرام نمازخانه دبیرستان',
      '۱۴۰۵/۰۹/۱۰'
    );
  }

  const calendarCount = db.prepare('SELECT COUNT(*) AS cnt FROM calendar_events').get() as { cnt: number };
  if (calendarCount.cnt === 0) {
    const insertEvent = db.prepare(`
      INSERT INTO calendar_events (title, event_date, category, grade_scope, description)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertEvent.run('آغاز امتحانات نوبت اول (برنامه نمونه)', '۱۴۰۵/۱۰/۱۰', 'آزمون و ارزشیابی', 'هفتم، هشتم و نهم', 'برنامه دقیق امتحانات توسط معاونت آموزشی بارگذاری می‌شود.');
    insertEvent.run('جلسه انجمن اولیا و مربیان (نمونه)', '۱۴۰۵/۱۰/۲۵', 'نشست اولیا', 'همه پایه‌ها', 'بررسی پیشرفت تحصیلی نیم‌سال اول و گفت‌وگو با دبیران.');
    insertEvent.run('مرحله مدرسه‌ای جشنواره نوجوان خوارزمی (نمونه)', '۱۴۰۵/۱۱/۱۵', 'علمی و پژوهشی', 'هفتم، هشتم و نهم', 'ارائه دست‌سازه‌ها و پروژه‌های پژوهشی دانش‌آموزان.');
  }

  const faqCount = db.prepare('SELECT COUNT(*) AS cnt FROM faqs').get() as { cnt: number };
  if (faqCount.cnt === 0) {
    const insertFaq = db.prepare(`
      INSERT INTO faqs (question, answer, category, display_order)
      VALUES (?, ?, ?, ?)
    `);
    insertFaq.run(
      'ساعت حضور دانش‌آموزان و ساعت پاسخ‌گویی اداری مدرسه چه زمانی است؟',
      'ساعات دقیق آغاز و پایان کلاس‌ها و زمان مراجعه اولیا بر اساس اطلاعات ثبت‌شده در صفحه تماس با ما (قابل ویرایش از پنل مدیریت) اعلام می‌شود.',
      'ثبت‌نام و امور اداری',
      1
    );
    insertFaq.run(
      'چگونه می‌توانیم برنامه هفتگی و فایل‌های کمک‌آموزشی هر پایه را دریافت کنیم؟',
      'با مراجعه به بخش «کلاس‌های آموزشی» و انتخاب پایه هفتم، هشتم یا نهم، برنامه هفتگی دروس، فعالیت‌ها و فایل‌های آموزشی بارگذاری‌شده توسط دبیران در دسترس است.',
      'آموزش و کلاس‌ها',
      2
    );
    insertFaq.run(
      'نحوه ارتباط اولیا با مدیریت و معاونان مدرسه چگونه است؟',
      'اولیای گرامی می‌توانند از طریق فرم ارسال پیام در صفحه «تماس با ما»، تماس تلفنی در ساعات اداری یا هماهنگی حضوری با دفتر مدرسه در ارتباط باشند.',
      'ارتباط با اولیا',
      3
    );
  }
}
