import { Code2, Phone, ShieldAlert } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export function DeveloperPage() {
  const { t } = useApp();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14 md:py-20">
      <div className="bg-white border border-[#E5EDE8] rounded-2xl p-8 shadow-xs space-y-6">
        <div className="w-12 h-12 rounded-xl bg-[#E9F7EF] text-[#087A50] flex items-center justify-center">
          <Code2 className="w-6 h-6" />
        </div>

        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#087A50]">
            {t.developer.title}
          </span>
          <h1 className="font-display text-3xl font-bold text-[#064E3B] mt-1">
            {t.developer.name}
          </h1>
          <p className="text-sm font-medium text-[#6B7C72] mt-1">{t.developer.role}</p>
        </div>

        <p className="text-sm text-[#172B24] leading-relaxed">{t.developer.inquiryLine}</p>

        <div className="p-4 rounded-xl bg-[#F8FBF9] border border-[#E5EDE8] flex items-center justify-between gap-4">
          <div>
            <span className="block text-xs text-[#6B7C72]">{t.developer.phoneLabel}</span>
            <span className="font-mono-num text-lg font-bold text-[#064E3B]">
              {t.developer.phoneNumber}
            </span>
          </div>
          <a
            href={`tel:${t.developer.phoneNumber}`}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] inline-flex items-center gap-2 shrink-0"
          >
            <Phone className="w-4 h-4" />
            <span>{t.developer.phoneNumber}</span>
          </a>
        </div>

        <div className="pt-4 border-t border-[#E5EDE8] flex items-start gap-2.5 text-xs text-[#6B7C72]">
          <ShieldAlert className="w-4 h-4 text-[#C6A45C] shrink-0 mt-0.5" />
          <p>{t.developer.separationNote}</p>
        </div>
      </div>
    </div>
  );
}
