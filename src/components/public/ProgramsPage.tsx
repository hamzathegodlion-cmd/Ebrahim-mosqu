import { CalendarClock, BookOpen } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { pickLocalized } from '../../i18n/translations';

export function ProgramsPage() {
  const { language, t, programs } = useApp();
  const published = programs.filter((p) => p.isPublished);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#087A50]">
          {t.brandName}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B]">
          {t.programs.title}
        </h1>
        <p className="text-base text-[#6B7C72] leading-relaxed">{t.programs.subtitle}</p>
      </div>

      {published.length === 0 ? (
        <div className="bg-[#F8FBF9] border border-[#E5EDE8] rounded-xl p-10 text-center text-[#6B7C72]">
          {t.programs.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {published.map((prog) => (
            <article
              key={prog.id}
              className="bg-white border border-[#E5EDE8] rounded-xl p-6 flex flex-col justify-between hover:border-[#087A50]/40 transition-colors"
            >
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center mb-4">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="font-display font-bold text-lg text-[#064E3B] mb-2">
                  {pickLocalized(language, prog.titleAm, prog.titleEn, prog.titleAr)}
                </h2>
                <p className="text-sm text-[#172B24]/85 leading-relaxed">
                  {pickLocalized(
                    language,
                    prog.descriptionAm,
                    prog.descriptionEn,
                    prog.descriptionAr
                  )}
                </p>
              </div>
              {prog.scheduleNote && (
                <div className="mt-5 pt-4 border-t border-[#E5EDE8] flex items-center gap-2 text-xs font-medium text-[#6B7C72]">
                  <CalendarClock className="w-4 h-4 text-[#087A50]" />
                  <span>
                    {t.programs.scheduleLabel}: {prog.scheduleNote}
                  </span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
