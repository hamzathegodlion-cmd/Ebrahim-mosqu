import { Phone, Mail, MapPin } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { pickLocalized } from '../../i18n/translations';
import type { AppRoute } from './Navbar';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { language, t, siteContent } = useApp();
  const address = pickLocalized(
    language,
    siteContent.contactAddressAm,
    siteContent.contactAddressEn,
    siteContent.contactAddressAr
  );

  return (
    <footer className="bg-[#F8FBF9] border-t border-[#E5EDE8] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Masjid Summary */}
          <div>
            <h2 className="font-display font-bold text-lg text-[#064E3B] mb-2">
              {t.brandName}
            </h2>
            <p className="text-sm text-[#6B7C72] leading-relaxed">
              {pickLocalized(
                language,
                siteContent.heroDescriptionAm,
                siteContent.heroDescriptionEn,
                siteContent.heroDescriptionAr
              )}
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7C72] mb-3">
              {t.brandName}
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="text-[#172B24] hover:text-[#087A50] transition-colors cursor-pointer"
                >
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/quran-education')}
                  className="text-[#172B24] hover:text-[#087A50] transition-colors cursor-pointer"
                >
                  {t.nav.quranEducation}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/programs')}
                  className="text-[#172B24] hover:text-[#087A50] transition-colors cursor-pointer"
                >
                  {t.nav.programs}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/support')}
                  className="text-[#172B24] hover:text-[#087A50] transition-colors cursor-pointer"
                >
                  {t.nav.support}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/suggestions')}
                  className="text-[#172B24] hover:text-[#087A50] transition-colors cursor-pointer"
                >
                  {t.nav.suggestions}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="text-[#172B24] hover:text-[#087A50] transition-colors cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </li>
            </ul>
          </div>

          {/* Official Masjid Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7C72] mb-3">
              {t.nav.contact}
            </h3>
            <div className="space-y-2.5 text-sm text-[#172B24]">
              {siteContent.contactPhone && (
                <a
                  href={`tel:${siteContent.contactPhone}`}
                  className="flex items-center gap-2 hover:text-[#087A50] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#087A50] shrink-0" />
                  <span className="tabular-nums">{siteContent.contactPhone}</span>
                </a>
              )}
              {siteContent.contactEmail && (
                <a
                  href={`mailto:${siteContent.contactEmail}`}
                  className="flex items-center gap-2 hover:text-[#087A50] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#087A50] shrink-0" />
                  <span>{siteContent.contactEmail}</span>
                </a>
              )}
              <div className="flex items-start gap-2 text-[#6B7C72]">
                <MapPin className="w-4 h-4 text-[#087A50] shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar + Clearly Separated Developer Credit */}
        <div className="mt-10 pt-6 border-t border-[#E5EDE8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7C72]">
          <p>
            © {new Date().getFullYear()} {t.brandName}.
          </p>
          {siteContent.showDeveloperCredit && (
            <div className="flex flex-wrap items-center gap-3">
              <span>{t.developer.creditLine}</span>
              <a
                href={`tel:${t.developer.phoneNumber}`}
                className="font-mono-num text-[#087A50] hover:underline font-medium"
              >
                {t.developer.phoneNumber}
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/developer')}
                className="text-[#064E3B] font-medium hover:underline cursor-pointer"
              >
                {t.nav.developer}
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
