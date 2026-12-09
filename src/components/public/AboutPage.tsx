import { useState } from 'react';
import { Compass, Eye, HeartHandshake, BookOpen } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { pickLocalized } from '../../i18n/translations';

export function AboutPage() {
  const { language, t, siteContent } = useApp();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#087A50]">
            {t.brandName}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B]">
            {t.about.title}
          </h1>
          <p className="text-base text-[#6B7C72] leading-relaxed">{t.about.subtitle}</p>
          <p className="text-base text-[#172B24] leading-relaxed pt-2">
            {pickLocalized(
              language,
              siteContent.aboutAm,
              siteContent.aboutEn,
              siteContent.aboutAr
            )}
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-[#E5EDE8] bg-[#E9F7EF] aspect-[4/3] flex items-center justify-center">
            {!imgFailed ? (
              <img
                src="/src/assets/images/about_mosque_arches_1796496728420.jpg"
                alt={t.about.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <BookOpen className="w-12 h-12 text-[#087A50]" />
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#F8FBF9] border border-[#E5EDE8] rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-white border border-[#E5EDE8] text-[#087A50] flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h2 className="font-display font-bold text-lg text-[#064E3B]">
            {t.about.missionTitle}
          </h2>
          <p className="text-sm text-[#172B24]/85 leading-relaxed">
            {pickLocalized(
              language,
              siteContent.missionAm,
              siteContent.missionEn,
              siteContent.missionAr
            )}
          </p>
        </div>

        <div className="bg-[#F8FBF9] border border-[#E5EDE8] rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-white border border-[#E5EDE8] text-[#087A50] flex items-center justify-center">
            <Eye className="w-5 h-5" />
          </div>
          <h2 className="font-display font-bold text-lg text-[#064E3B]">
            {t.about.visionTitle}
          </h2>
          <p className="text-sm text-[#172B24]/85 leading-relaxed">
            {pickLocalized(
              language,
              siteContent.visionAm,
              siteContent.visionEn,
              siteContent.visionAr
            )}
          </p>
        </div>

        <div className="bg-[#F8FBF9] border border-[#E5EDE8] rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-lg bg-white border border-[#E5EDE8] text-[#087A50] flex items-center justify-center">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h2 className="font-display font-bold text-lg text-[#064E3B]">
            {t.about.communityRoleTitle}
          </h2>
          <p className="text-sm text-[#172B24]/85 leading-relaxed">
            {pickLocalized(
              language,
              siteContent.communityRoleAm,
              siteContent.communityRoleEn,
              siteContent.communityRoleAr
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
