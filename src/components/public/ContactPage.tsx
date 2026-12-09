import { useState } from 'react';
import {
  APIProvider,
  Map as GoogleMapView,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { Phone, Mail, MapPin, Clock, Search, ExternalLink, ShieldCheck } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { pickLocalized } from '../../i18n/translations';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function MasjidMarker({
  position,
  title,
  address,
}: {
  position: { lat: number; lng: number };
  title: string;
  address: string;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={title}
        onClick={() => setInfoOpen((o) => !o)}
      >
        <Pin background="#087A50" glyphColor="#FFFFFF" borderColor="#064E3B" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={() => setInfoOpen(false)}>
          <div className="p-1 max-w-[220px]">
            <p className="font-bold text-sm text-[#064E3B]">{title}</p>
            <p className="text-xs text-[#6B7C72] mt-0.5">{address}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ContactPage() {
  const { language, t, siteContent } = useApp();
  const [nearbyQuery, setNearbyQuery] = useState('');
  const [nearbyAnswer, setNearbyAnswer] = useState('');
  const [nearbyPlaces, setNearbyPlaces] = useState<{ title: string; uri: string }[]>([]);
  const [nearbyError, setNearbyError] = useState('');
  const [nearbyLoading, setNearbyLoading] = useState(false);

  const address = pickLocalized(
    language,
    siteContent.contactAddressAm,
    siteContent.contactAddressEn,
    siteContent.contactAddressAr
  );
  const hours = pickLocalized(
    language,
    siteContent.contactHoursAm,
    siteContent.contactHoursEn,
    siteContent.contactHoursAr
  );

  const center = {
    lat: Number(siteContent.mapLat) || 9.0192,
    lng: Number(siteContent.mapLng) || 38.7525,
  };

  const handleSearchNearby = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nearbyQuery.trim() || nearbyLoading) return;
    setNearbyLoading(true);
    setNearbyError('');
    try {
      const res = await fetch('/api/ai/nearby-places', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: nearbyQuery.trim(),
          language,
          lat: center.lat,
          lng: center.lng,
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        places?: { title: string; uri: string }[];
        error?: string;
      };
      if (!res.ok) {
        setNearbyError(data.error || t.common.errorOccurred);
      } else {
        setNearbyAnswer(data.answer || '');
        setNearbyPlaces(data.places || []);
      }
    } catch {
      setNearbyError(t.common.errorOccurred);
    } finally {
      setNearbyLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#087A50]">
          {t.brandName}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B]">
          {t.contact.title}
        </h1>
        <p className="text-base text-[#6B7C72] leading-relaxed">{t.contact.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Verified Contact Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-5">
            {siteContent.contactPhone && (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-[#6B7C72]">{t.contact.phoneLabel}</p>
                  <a
                    href={`tel:${siteContent.contactPhone}`}
                    className="text-sm font-semibold text-[#172B24] hover:text-[#087A50] tabular-nums"
                  >
                    {siteContent.contactPhone}
                  </a>
                </div>
              </div>
            )}

            {siteContent.contactEmail && (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-[#6B7C72]">{t.contact.emailLabel}</p>
                  <a
                    href={`mailto:${siteContent.contactEmail}`}
                    className="text-sm font-semibold text-[#172B24] hover:text-[#087A50]"
                  >
                    {siteContent.contactEmail}
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-[#6B7C72]">{t.contact.addressLabel}</p>
                <p className="text-sm font-medium text-[#172B24]">{address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#E9F7EF] text-[#087A50] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-[#6B7C72]">{t.contact.hoursLabel}</p>
                <p className="text-sm font-medium text-[#172B24]">{hours}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5EDE8] flex items-center gap-2 text-xs text-[#6B7C72]">
              <ShieldCheck className="w-4 h-4 text-[#087A50] shrink-0" />
              <span>{t.contact.verifiedOnlyNote}</span>
            </div>
          </div>

          {/* Nearby Search via Google Maps Grounding */}
          <div className="bg-[#F8FBF9] border border-[#E5EDE8] rounded-xl p-6 space-y-3">
            <h2 className="font-display font-bold text-base text-[#064E3B]">
              {t.contact.nearbyTitle}
            </h2>
            <p className="text-xs text-[#6B7C72]">{t.contact.nearbySubtitle}</p>

            <form onSubmit={(e) => void handleSearchNearby(e)} className="flex gap-2">
              <input
                type="text"
                value={nearbyQuery}
                onChange={(e) => setNearbyQuery(e.target.value)}
                placeholder={t.contact.nearbyPlaceholder}
                className="flex-1 min-h-[42px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm"
              />
              <button
                type="submit"
                disabled={nearbyLoading || !nearbyQuery.trim()}
                className="min-h-[42px] px-4 rounded-lg bg-[#087A50] text-white text-xs font-semibold hover:bg-[#075B42] disabled:opacity-50 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{t.contact.nearbyBtn}</span>
              </button>
            </form>

            {nearbyError && (
              <p className="text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                {nearbyError}
              </p>
            )}

            {nearbyAnswer && (
              <div className="bg-white border border-[#E5EDE8] rounded-lg p-3.5 space-y-2.5">
                <p className="text-xs text-[#172B24] leading-relaxed whitespace-pre-wrap">
                  {nearbyAnswer}
                </p>
                {nearbyPlaces.length > 0 && (
                  <div className="pt-2 border-t border-[#E5EDE8] space-y-1.5">
                    {nearbyPlaces.map((pl, idx) => (
                      <a
                        key={`${pl.uri}_${idx}`}
                        href={pl.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#087A50] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>{pl.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Interactive Google Map */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-4 space-y-3">
            <h2 className="font-display font-bold text-base text-[#064E3B]">
              {t.contact.mapTitle}
            </h2>
            <div className="h-[380px] sm:h-[440px] w-full rounded-lg overflow-hidden border border-[#E5EDE8] bg-[#F8FBF9]">
              {GOOGLE_MAPS_API_KEY ? (
                <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
                  <GoogleMapView
                    defaultCenter={center}
                    defaultZoom={15}
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    gestureHandling="greedy"
                    className="w-full h-full"
                  >
                    <MasjidMarker
                      position={center}
                      title={t.brandName}
                      address={address}
                    />
                  </GoogleMapView>
                </APIProvider>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-sm text-[#6B7C72]">
                  <MapPin className="w-8 h-8 text-[#087A50] mb-2" />
                  <p className="font-semibold text-[#064E3B]">{t.brandName}</p>
                  <p className="mt-1">{address}</p>
                  <p className="mt-2 text-xs font-mono-num">
                    {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
