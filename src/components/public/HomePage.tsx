import { useState } from 'react';
import { BookOpen, ArrowRight, ArrowLeft, Megaphone, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { pickLocalized } from '../../i18n/translations';
import type { AppRoute } from '../layout/Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { language, dir, t, siteContent, programs } = useApp();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const heroDescription = pickLocalized(
    language,
    siteContent.heroDescriptionAm,
    siteContent.heroDescriptionEn,
    siteContent.heroDescriptionAr
  );

  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const publishedPrograms = programs.filter((p) => p.isPublished).slice(0, 3);

  return (
    <div>
      {/* Hero Section — Balanced Editorial Split */}
      <section className="islamic-lattice-bg border-b border-[#E5EDE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#087A50]">
                <span className="w-6 h-[2px] bg-[#C6A45C]" />
                <span>{t.brandName}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#064E3B] leading-[1.2] tracking-tight">
                {t.hero.title}
              </h1>

              <p className="text-base sm:text-lg text-[#172B24]/85 leading-relaxed max-w-xl">
                {heroDescription}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="min-h-[46px] px-5 py-3 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{t.hero.learnAboutBtn}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/quran-education')}
                  className="min-h-[46px] px-5 py-3 rounded-lg border border-[#087A50]/25 bg-white text-[#064E3B] text-sm font-semibold hover:bg-[#E9F7EF] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#087A50]" />
                  <span>{t.hero.exploreQuranBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="min-h-[46px] px-4 py-3 rounded-lg text-sm font-semibold text-[#087A50] hover:bg-[#E9F7EF]/60 transition-colors cursor-pointer"
                >
                  {t.hero.loginBtn}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#E5EDE8] bg-[#E9F7EF] shadow-sm aspect-video flex items-center justify-center">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_quran_light_1796496729036.jpg"
                    alt={t.brandName}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-8 text-center">
                    <BookOpen className="w-12 h-12 text-[#087A50] mx-auto mb-3" />
                    <p className="font-display font-bold text-[#064E3B]">{t.brandName}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Clear Community Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 hover:border-[#087A50]/40 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-lg text-[#064E3B] mb-2">
              {t.quranEdu.title}
            </h2>
            <p className="text-sm text-[#6B7C72] leading-relaxed mb-4">
              {t.quranEdu.subtitle}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/quran-education')}
              className="text-sm font-semibold text-[#087A50] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{t.hero.exploreQuranBtn}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 hover:border-[#087A50]/40 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-lg text-[#064E3B] mb-2">
              {t.programs.title}
            </h2>
            <p className="text-sm text-[#6B7C72] leading-relaxed mb-4">
              {t.programs.subtitle}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/programs')}
              className="text-sm font-semibold text-[#087A50] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{t.nav.programs}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 hover:border-[#087A50]/40 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-lg text-[#064E3B] mb-2">
              {t.support.title}
            </h2>
            <p className="text-sm text-[#6B7C72] leading-relaxed mb-4">
              {t.support.subtitle}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/support')}
              className="text-sm font-semibold text-[#087A50] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{t.nav.support}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Programs & Announcements */}
      <section className="bg-[#F8FBF9] border-y border-[#E5EDE8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Published Programs Preview */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#064E3B]">
                {t.programs.title}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('/programs')}
                className="text-sm font-semibold text-[#087A50] hover:underline cursor-pointer"
              >
                {t.common.all}
              </button>
            </div>
            <div className="space-y-3">
              {publishedPrograms.length > 0 ? (
                publishedPrograms.map((prog) => (
                  <div
                    key={prog.id}
                    className="bg-white border border-[#E5EDE8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-semibold text-base text-[#172B24]">
                        {pickLocalized(language, prog.titleAm, prog.titleEn, prog.titleAr)}
                      </h3>
                      <p className="text-sm text-[#6B7C72] mt-1">
                        {pickLocalized(
                          language,
                          prog.descriptionAm,
                          prog.descriptionEn,
                          prog.descriptionAr
                        )}
                      </p>
                    </div>
                    {prog.scheduleNote && (
                      <span className="text-xs font-medium text-[#087A50] whitespace-nowrap shrink-0">
                        {prog.scheduleNote}
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 text-sm text-[#6B7C72]">
                  {t.programs.empty}
                </div>
              )}
            </div>
          </div>

          {/* Masjid Announcements */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#087A50]" />
              <h2 className="font-display text-2xl font-bold text-[#064E3B]">
                {t.hero.announcementsTitle}
              </h2>
            </div>
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4">
              {siteContent.announcements && siteContent.announcements.length > 0 ? (
                siteContent.announcements.map((ann) => (
                  <article key={ann.id} className="pb-4 last:pb-0 border-b last:border-b-0 border-[#E5EDE8]">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-sm text-[#172B24]">
                        {pickLocalized(language, ann.titleAm, ann.titleEn, ann.titleAr)}
                      </h3>
                      <time className="text-xs font-mono-num text-[#6B7C72] shrink-0">
                        {ann.date}
                      </time>
                    </div>
                    <p className="text-sm text-[#6B7C72] leading-relaxed">
                      {pickLocalized(language, ann.bodyAm, ann.bodyEn, ann.bodyAr)}
                    </p>
                  </article>
                ))
              ) : (
                <p className="text-sm text-[#6B7C72]">{t.hero.noAnnouncements}</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
