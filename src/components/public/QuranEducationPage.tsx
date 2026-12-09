import { useMemo, useState } from 'react';
import { BookOpen, Search, Sparkles, Send } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { pickLocalized } from '../../i18n/translations';
import { QURAN_SURAHS } from '../../data/surahs';

export function QuranEducationPage() {
  const { language, t, siteContent } = useApp();
  const [imgFailed, setImgFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return QURAN_SURAHS;
    return QURAN_SURAHS.filter(
      (s) =>
        String(s.number).includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.nameAr.includes(search.trim())
    );
  }, [search]);

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || aiLoading) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/study-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim(), language }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok) {
        setAiError(data.error || t.common.errorOccurred);
      } else {
        setAiAnswer(data.answer || '');
      }
    } catch {
      setAiError(t.common.errorOccurred);
    } finally {
      setAiLoading(false);
    }
  };

  const pillars = [
    { title: t.quranEdu.pillars.hifzTitle, desc: t.quranEdu.pillars.hifzDesc },
    { title: t.quranEdu.pillars.tilawahTitle, desc: t.quranEdu.pillars.tilawahDesc },
    { title: t.quranEdu.pillars.tajweedTitle, desc: t.quranEdu.pillars.tajweedDesc },
    { title: t.quranEdu.pillars.murajaahTitle, desc: t.quranEdu.pillars.murajaahDesc },
    { title: t.quranEdu.pillars.mannersTitle, desc: t.quranEdu.pillars.mannersDesc },
    { title: t.quranEdu.pillars.growthTitle, desc: t.quranEdu.pillars.growthDesc },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16 space-y-14">
      {/* Intro Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#087A50]">
            {t.brandName}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B]">
            {t.quranEdu.title}
          </h1>
          <p className="text-base text-[#6B7C72] leading-relaxed">{t.quranEdu.subtitle}</p>
          <p className="text-base text-[#172B24] leading-relaxed">
            {pickLocalized(
              language,
              siteContent.quranEducationAm,
              siteContent.quranEducationEn,
              siteContent.quranEducationAr
            )}
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden border border-[#E5EDE8] bg-[#E9F7EF] aspect-[4/3] flex items-center justify-center">
            {!imgFailed ? (
              <img
                src="/src/assets/images/education_tajweed_study_1796496729154.jpg"
                alt={t.quranEdu.title}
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

      {/* Six Education Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {pillars.map((p, idx) => (
          <div
            key={p.title}
            className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-2"
          >
            <div className="text-xs font-mono-num font-semibold text-[#C6A45C]">
              0{idx + 1}
            </div>
            <h2 className="font-display font-bold text-base text-[#064E3B]">{p.title}</h2>
            <p className="text-sm text-[#6B7C72] leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>

      {/* 114 Surahs Explorer + Study Companion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Verified 114 Surahs Table */}
        <div className="lg:col-span-7 bg-white border border-[#E5EDE8] rounded-xl overflow-hidden">
          <div className="p-5 border-b border-[#E5EDE8] bg-[#F8FBF9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-lg text-[#064E3B]">
                {t.quranEdu.surahExplorerTitle}
              </h2>
              <p className="text-xs text-[#6B7C72] mt-0.5">
                {t.quranEdu.surahExplorerSubtitle}
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#6B7C72] absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.quranEdu.searchSurahPlaceholder}
                className="w-full ps-9 pe-3 py-2 rounded-lg border border-[#E5EDE8] bg-white text-sm text-[#172B24] focus:outline-none focus:border-[#087A50]"
              />
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto divide-y divide-[#E5EDE8]">
            {filteredSurahs.map((s) => (
              <div
                key={s.number}
                className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-[#F8FBF9]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#E9F7EF] text-[#064E3B] text-xs font-mono-num font-semibold flex items-center justify-center shrink-0">
                    {s.number}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#172B24] truncate">
                      {s.nameEn}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-quran text-lg text-[#064E3B]" dir="rtl">
                    {s.nameAr}
                  </span>
                  <span className="text-xs font-mono-num text-[#6B7C72] whitespace-nowrap">
                    {s.ayahCount} {t.quranEdu.ayahsUnit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Qur'an Study Companion */}
        <div className="lg:col-span-5 bg-[#F8FBF9] border border-[#E5EDE8] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#087A50] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#064E3B]">
                {t.quranEdu.aiHelperTitle}
              </h2>
              <p className="text-xs text-[#6B7C72]">{t.quranEdu.aiHelperSubtitle}</p>
            </div>
          </div>

          <form onSubmit={(e) => void handleAskAi(e)} className="space-y-3">
            <textarea
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t.quranEdu.aiPromptPlaceholder}
              className="w-full rounded-lg border border-[#E5EDE8] bg-white p-3 text-sm text-[#172B24] focus:outline-none focus:border-[#087A50]"
            />
            <button
              type="submit"
              disabled={aiLoading || !question.trim()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{aiLoading ? t.quranEdu.aiLoading : t.quranEdu.aiAskBtn}</span>
            </button>
          </form>

          {aiError && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
              {aiError}
            </div>
          )}

          {aiAnswer && (
            <div className="p-4 rounded-lg bg-white border border-[#E5EDE8] text-sm text-[#172B24] leading-relaxed whitespace-pre-wrap">
              {aiAnswer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
