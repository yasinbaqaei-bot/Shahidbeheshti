const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)] ?? d);
}

export function formatPersianDate(dateString: string | null | undefined): string {
  if (!dateString) return 'نامشخص';
  try {
    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) return toPersianDigits(dateString);
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(parsed);
  } catch {
    return toPersianDigits(dateString);
  }
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '۰ کیلوبایت';
  if (bytes < 1024) return `${toPersianDigits(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${toPersianDigits(Math.round(bytes / 1024))} کیلوبایت`;
  return `${toPersianDigits((bytes / (1024 * 1024)).toFixed(1))} مگابایت`;
}

export function safeJsonParse<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('خواندن فایل ناموفق بود.'));
      }
    };
    reader.onerror = () => reject(new Error('خطا در خواندن فایل انتخاب‌شده.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadAdminFile(
  token: string,
  file: File
): Promise<{ url: string; fileName: string; mimeType: string; sizeBytes: number }> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('حجم فایل نباید بیشتر از ۵ مگابایت باشد.');
  }
  const dataBase64 = await readFileAsBase64(file);
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      filename: file.name,
      mimeType: file.type,
      dataBase64,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'بارگذاری فایل ناموفق بود.');
  }
  return data;
}

export function gradeLabel(grade: number): string {
  if (grade === 7) return 'پایه هفتم';
  if (grade === 8) return 'پایه هشتم';
  if (grade === 9) return 'پایه نهم';
  return `پایه ${toPersianDigits(grade)}`;
}
