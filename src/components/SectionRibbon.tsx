import { Search } from 'lucide-react';

interface SectionRibbonProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenSearch: () => void;
}

const SUB_LINKS = [
  { label: 'معرفی مدرسه', path: '/about' },
  { label: 'دبیران و کادر', path: '/teachers' },
  { label: 'پایه‌های تحصیلی', path: '/classes' },
  { label: 'امکانات', path: '/facilities' },
  { label: 'افتخارات', path: '/honors' },
  { label: 'اخبار و اطلاعیه‌ها', path: '/news' },
  { label: 'گالری تصاویر', path: '/gallery' },
  { label: 'تقویم مدرسه', path: '/calendar' },
  { label: 'سؤالات متداول', path: '/faq' },
];

export function SectionRibbon({ currentPath, onNavigate, onOpenSearch }: SectionRibbonProps) {
  return (
    <div className="bg-slate-100/90 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 overflow-x-auto">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {SUB_LINKS.map((link) => {
            const active =
              link.path === '/classes'
                ? currentPath.startsWith('/classes')
                : link.path === '/news'
                  ? currentPath.startsWith('/news')
                  : currentPath === link.path;
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => onNavigate(link.path)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B192C] text-white'
                    : 'text-slate-600 hover:bg-white hover:text-[#0B192C]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:border-[#1E40AF] hover:text-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span>جست‌وجوی سریع</span>
        </button>
      </div>
    </div>
  );
}
